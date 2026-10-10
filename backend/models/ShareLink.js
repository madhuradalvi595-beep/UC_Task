const mongoose = require("mongoose");
const schema2 = new mongoose.Schema({
vaultEntryId : String,
token : String,
createdAt : Date,
used : Boolean,
expiresAt : Date
});
const sharelink = mongoose.model("sharelink",schema2);
module.exports = sharelink;