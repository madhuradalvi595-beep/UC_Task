
const mongoose = require("mongoose");

const deliveryAttemptSchema = new mongoose.Schema({

    deliveryId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "delivery",
        required: true
    },

    timestamp: {
        type: Date,
        default: Date.now
    },

    statusCode: {
        type: Number,
        default: null
    },

    duration: {
        type: Number,
        required: true
    },

    error: {
        type: String,
        default: null
    }

});

module.exports = mongoose.model("deliveryAttempt", deliveryAttemptSchema);
