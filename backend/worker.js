
require("dotenv").config();

const mongoose = require("mongoose");
const { Worker, DelayedError } = require("bullmq");
const { checkRateLimit } = require("./config/rateLimiter");
const { connection } = require("./config/queue");
const DeliveryAttempt = require("./models/DeliveryAttempt.js");
const Delivery = require("./models/Delivery.js");
const Event = require("./models/Event.js");
const Endpoint = require("./models/Endpoint.js");
const Redis = require("ioredis");
const publisher = new Redis({
    ...connection,
    maxRetriesPerRequest: null
});
publisher.on("connect", () => {
    console.log("Redis publisher connected");
});

const retryDelay = (attemptsMade) => {

    let delay = 30000;

    for (let i = 1; i < attemptsMade; i++) {
        delay = delay * 2;
    }

    const extraTime = Math.floor(Math.random() * 10000);

    delay = delay + extraTime;

    if (delay > 3600000) {
        delay = 3600000;
    }

    return delay;
};

const publishDeliveryUpdate = async (delivery) => {

    const update = {
        userId: delivery.userId.toString(),
        deliveryId: delivery._id.toString(),
        eventId: delivery.eventId.toString(),
        endpointId: delivery.endpointId.toString(),
        status: delivery.status,
        attemptCount: delivery.attemptCount,
        updatedAt: delivery.updatedAt
    };

    try {

        await publisher.publish(
            "hookshot:feed",
            JSON.stringify(update)
        );

        console.log("Delivery update published:", delivery._id);

    } catch (error) {

        console.log("Redis publishing failed:", error.message);
    }
};

const startWorker = async () => {

    await mongoose.connect(process.env.mongodb_uri);
    console.log("Worker connected to MongoDB");

    const worker = new Worker(
        "webhook-deliveries",

        async (job, token) => {

            const deliveryId = job.data.deliveryId;

            console.log("Processing delivery:", deliveryId);

            const delivery = await Delivery.findById(deliveryId);

            if (!delivery) {
                throw new Error("Delivery not found");
            }

            const event = await Event.findById(delivery.eventId);
            const endpoint = await Endpoint.findById(delivery.endpointId);

            if (!event || !endpoint || !endpoint.active) {

                delivery.status = "dead";
                await delivery.save();

                await publishDeliveryUpdate(delivery);

                return;
            }
            const rateLimit = await checkRateLimit(
                endpoint._id.toString(),
                endpoint.maxRps || 5
            );
            if (!rateLimit.allowed) {
                console.log(
                    "delayed error ",
                    delivery._id
                );
                await job.moveToDelayed(
                    Date.now() + rateLimit.delay,
                    token
                );
                throw new DelayedError();
            }
            const startTime = Date.now();
            let statusCode = null;
            let errorMessage = null;
            let retryAfterMs = null;
            console.log("Endpoint URL being called:", endpoint.url);

            try {

                const response = await fetch(endpoint.url, {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                        "DeliverId": delivery._id.toString(),
                        "EventId": event._id.toString()
                    },

                    body: JSON.stringify({
                        id: event._id,
                        type: event.type,
                        data: event.data
                    }),

                    signal: AbortSignal.timeout(10000)
                });

                statusCode = response.status;

                if (statusCode === 429) {

                    const retryAfter = response.headers.get("retry-after");

                    if (retryAfter) {

                        if (!isNaN(Number(retryAfter))) {

                            retryAfterMs = Number(retryAfter) * 1000;

                        } else {

                            const retryDate = new Date(retryAfter).getTime();

                            if (!isNaN(retryDate)) {
                                retryAfterMs = retryDate - Date.now();

                                if (retryAfterMs < 0) {
                                    retryAfterMs = 0;
                                }
                            }
                        }
                    }
                }

                if (!response.ok) {
                    throw new Error(
                        "Receiver responded with status " + statusCode
                    );
                }

                delivery.status = "succeeded";

            } catch (error) {

                
                console.log("Fetch error:", error);

                errorMessage = error.message;

                
                if (job.attemptsMade + 1 >= 12) {
                    delivery.status = "dead";
                } else {
                    delivery.status = "retrying";
                }
            }

           
            const duration = Date.now() - startTime;

           
            delivery.attemptCount++;

            await delivery.save();

            await DeliveryAttempt.create({
                deliveryId: delivery._id,
                statusCode: statusCode,
                duration: duration,
                error: errorMessage
            });

            await publishDeliveryUpdate(delivery);

           
            if (errorMessage) {

                const retryError = new Error(errorMessage);

                retryError.retryAfterMs = retryAfterMs;

                throw retryError;
            }

            console.log("Delivery succeeded:", delivery._id);

        },
        {
            connection: {
                ...connection,
                maxRetriesPerRequest: null
            },
            settings: {
                backoffStrategy: (attemptsMade, type, error) => {

                    if (error &&
                        error.retryAfterMs !== null &&
                        error.retryAfterMs !== undefined) {

                        return error.retryAfterMs;
                    }

                    return retryDelay(attemptsMade);
                }
            }
        }
    );

    worker.on("completed", (job) => {
        console.log("Job completed:", job.id);
    });

    worker.on("failed", (job, error) => {
        console.log("Job failed:", job?.id, error.message);
    });

    console.log("Webhook worker is running");
};

startWorker().catch((error) => {
    console.error("Worker startup failed:", error);
    process.exit(1);
});
