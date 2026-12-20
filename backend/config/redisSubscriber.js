
const Redis = require("ioredis");
const { connection } = require("./queue.js");

// Create a dedicated Redis subscriber connection
const subscriber = new Redis({
    ...connection,
    maxRetriesPerRequest: null
});

subscriber.on("connect", () => {
    console.log("Redis subscriber connected");
});

subscriber.on("error", (error) => {
    console.log("Redis subscriber error:", error.message);
});

module.exports = subscriber;
