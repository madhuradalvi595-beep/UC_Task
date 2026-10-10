const mongoose = require("mongoose");
const schema1 = new mongoose.Schema({
userId : String,
label : String,
password : String,
createdAt : Date
});
const vaultentry = mongoose.model("vaultentry",schema1);
module.exports = vaultentry;