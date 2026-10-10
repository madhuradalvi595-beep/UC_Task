const express = require("express");
const Event = require("../models/Event.js");
const middleware = require("../middleware/Middleware.js");
const getActiveEndpoints = require("../helpers/getActiveEndpoints.js");
const rateLimit = require("../middleware/rateLimit.js");
const router = express.Router();
const eventLimiter = rateLimit({
    limit: 10,
    windowMs: 60 * 1000,
    keyFn: (req) => req.user.id
});
router.post("/events", middleware,eventLimiter, async (req, res) => {
    const { type, data } = req.body;
    const idempotencyKey = req.headers["idempotency-key"];

    if (!idempotencyKey) {
        return res.status(400).json({ message: "Idempotency-Key header is required" });
    }
    if (!type || typeof type !== "string")  {
        return res.status(400).json({ message: "Event type is required" });
    }
    if  (data !== undefined && typeof data !== "object")  {
        return res.status(400).json({ message: "data must be an object" });
    }

    try {
        const endpoints = await getActiveEndpoints(req.user.id);

        const event = await Event.create({
            userId: req.user.id,
            type: type,
            data: data || {},
            idempotencyKey: idempotencyKey,
            endpointIds: endpoints.map((e) => e._id)
        });

        return res.status(201).json(event);
    } catch (error) {
        if (error.code === 11000) {
            const existing = await Event.findOne({
                userId: req.user.id,
                idempotencyKey: idempotencyKey
            });
            return res.status(200).json(existing);
        }
        return res.status(500).json({ message: "Something went wrong" });
    }
});

router.get("/events", middleware, async (req, res) => {
    const events = await Event.find({ userId: req.user.id })
        .sort({ createdAt: "descending" })
        .limit(50);
    res.json(events);
});

module.exports = router;