const { Queue } = require("bullmq");

const connection = {
    host: "127.0.0.1",
    port: 6379
};

const deliveryQueue = new Queue("webhook-deliveries", {
    connection: connection,

    defaultJobOptions: {
        attempts: 12,
        backoff: {
            type: "custom"
        }
    }
});

module.exports = {
    deliveryQueue,
    connection
};