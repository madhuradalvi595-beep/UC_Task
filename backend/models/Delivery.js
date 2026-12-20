const mongoose = require("mongoose");

const deliverySchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "userModel",
        required: true
    },

    eventId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "event",
        required: true
    },

    endpointId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "endpoint",
        required: true
    },

    status: {
        type: String,
        enum: ["pending", "succeeded", "retrying", "dead"],
        default: "pending"
    },

    attemptCount: {
        type: Number,
        default: 0
    },

    generation: {
        type: Number,
        default: 1,
        min: 1
    },

    redeliveryOf: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "delivery",
        default: null
    },

    redeliveryKey: {
        type: String,
        default: null
    }

}, { timestamps: true });


deliverySchema.index(
    {
        userId: 1,
        redeliveryOf: 1,
        redeliveryKey: 1
    },
    {
        unique: true,
        partialFilterExpression: {
            redeliveryKey: { $type: "string" }
        }
    }
);


module.exports = mongoose.model("delivery", deliverySchema);