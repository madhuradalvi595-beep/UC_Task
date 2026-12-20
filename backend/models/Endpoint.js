const mongoose = require("mongoose");

const endpointSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "userModel", required: true },
    url: { type: String, required: true },
    active: { type: Boolean, default: true },
    maxRps: {
    type: Number,
    default: 5
}
}, 
{ timestamps: true });

module.exports = mongoose.model("endpoint", endpointSchema);