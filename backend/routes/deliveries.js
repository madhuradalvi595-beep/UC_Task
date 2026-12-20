
const express = require("express");
const mongoose = require("mongoose");
const DeliveryAttempt = require("../models/DeliveryAttempt.js");
const Delivery = require("../models/Delivery.js");
const middleware = require("../middleware/Middleware.js");
const { deliveryQueue } = require("../config/queue.js");

const router = express.Router();
router.get("/deliveries", middleware, async (req, res) => {
    try {
        const deliveries = await Delivery.find({
            userId: req.user.id
        })
            .populate("eventId", "type data createdAt")
            .populate("endpointId", "url active")
            .sort({ createdAt: -1 })
            .limit(50)
            .lean();

       
        const deliveryIds = deliveries.map(delivery => delivery._id);

        
        const attempts = await DeliveryAttempt.find({
            deliveryId: { $in: deliveryIds }
        })
            .sort({ timestamp: 1 })
            .lean();

        
        const result = deliveries.map(delivery => {
            const deliveryAttempts = attempts.filter(attempt =>
                attempt.deliveryId.toString() === delivery._id.toString()
            );

            return {
                ...delivery,
                attempts: deliveryAttempts
            };
        });

        return res.status(200).json(result);

    } catch (error) {
        console.log("Fetching deliveries failed:", error.message);

        return res.status(500).json({
            message: "Could not fetch delivery history"
        });
    }
});
router.post("/deliveries/:id/redeliver", middleware, async (req, res) => {

    try {

        const deliveryId = req.params.id;
        const idempotencyKey = req.headers["idempotency-key"];

       
        if (!mongoose.isValidObjectId(deliveryId)) {
            return res.status(400).json({
                message: "Invalid delivery ID"
            });
        }

      
        if (!idempotencyKey || typeof idempotencyKey !== "string") {
            return res.status(400).json({
                message: "Idempotency-Key is required"
            });
        }

        
        const delivery = await Delivery.findOne({
            _id: deliveryId,
            userId: req.user.id
        });

        if (!delivery) {
            return res.status(404).json({
                message: "Delivery not found"
            });
        }

      
        if (delivery.status !== "dead") {
            return res.status(400).json({
                message: "Only dead deliveries can be redelivered"
            });
        }

       
        const existingDelivery = await Delivery.findOne({
            userId: req.user.id,
            redeliveryOf: deliveryId,
            redeliveryKey: idempotencyKey
        });

        if (existingDelivery) {
            return res.status(200).json({
                message: "This redelivery request was already processed",
                delivery: existingDelivery
            });
        }

        
        const newDelivery = await Delivery.create({
            userId: delivery.userId,
            eventId: delivery.eventId,
            endpointId: delivery.endpointId,
            status: "pending",
            attemptCount: 0,
            generation: (delivery.generation || 1) + 1,
            redeliveryOf: delivery._id,
            redeliveryKey: idempotencyKey
        });

       
        await deliveryQueue.waitUntilReady();

        await deliveryQueue.add(
            "deliver-webhook",
            {
                deliveryId: newDelivery._id.toString()
            },
            {
                jobId: newDelivery._id.toString()
            }
        );

        return res.status(202).json({
            message: "New delivery generation queued successfully",
            delivery: newDelivery
        });

    } catch (error) {

    if (error.code === 11000) {
    const existingDelivery = await Delivery.findOne({
    userId: req.user.id,
    redeliveryOf: req.params.id,
    redeliveryKey: req.headers["idempotency-key"]
});

            if (existingDelivery) {
                return res.status(200).json({
                    message: "This redelivery request was already processed",
                    delivery: existingDelivery
                });
            }
        }

        console.log("Manual redelivery failed:", error.message);

        return res.status(500).json({
            message: "Could not queue delivery for redelivery"
        });
    }

});

module.exports = router;
