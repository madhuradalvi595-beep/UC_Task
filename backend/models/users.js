const mongoose = require("mongoose");

const schema = new mongoose.Schema({
    email: String,
    passwordHash: String,
    refreshTokenVersion: Number,
    createdAt: Date,

    emailVerified: {
        type: Boolean,
        default: false
    },

    emailVerificationCodeHash: {
        type: String,
        default: null
    },

    emailVerificationExpiresAt: {
        type: Date,
        default: null
    },
    emailVerificationAttempts: {
    type: Number,
    default: 0
},

emailVerificationBlocked: {
    type: Boolean,
    default: false
}
});

const userModel = mongoose.model("userModel", schema);

module.exports = userModel;