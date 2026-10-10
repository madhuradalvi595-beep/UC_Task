const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "userModel", required: true },
    type: { type: String, required: true },
    data: { type: mongoose.Schema.Types.Mixed, default: {} },
    idempotencyKey: { type: String, required: true },
    endpointIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "endpoint" }]
}, { timestamps: true });
eventSchema.index({ userId: 1, idempotencyKey: 1 }, { unique: true });
module.exports = mongoose.model("event", eventSchema);