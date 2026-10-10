const mongoose = require("mongoose");
const schema = new mongoose.Schema({
email : String,
passwordHash : String,
refreshTokenVersion : Number,
createdAt : Date
});
const userModel = mongoose.model("userModel",schema);
module.exports = userModel;   