const express = require("express");
const vault = require("../models/vaultEntry.js");
const middleware = require("../middleware/Middleware.js");
const crypto = require("crypto");
const sharelink = require("../models/ShareLink.js");
const expressRouter = express.Router();
expressRouter.get("/vault", middleware, async (req, res) => {

    const entries = await vault.find({
        userId: req.user.id
    });

    res.json(entries);

});

expressRouter.post("/vault", middleware, async (req, res) => {
const label = req.body.label;
const password = req.body.password;
const entry = new vault({
        userId: req.user.id,
        label: label,
        password: password,
        createdAt: new Date()
    });

    await entry.save();

    res.json({
        message: "Vault entry created successfully"
    });
});
expressRouter.delete("/vault/:id", middleware, async (req, res) => {
const id = req.params.id;
       const entry = await vault.findOneAndDelete({
        _id: id,
        userId: req.user.id
    });
    if (!entry) {
        return res.status(404).json({
            message: "Entry not found"
        });
    }

    res.json({
        message: "Vault entry deleted successfully"
    });

});

expressRouter.post("/vault/:id/share",middleware, async(req,res) => {
const id = req.params.id;
const entry = await vault.findOne({
    _id : id,
    userId : req.user.id
})
if(!entry){
     return res.status(404).json({
            message: "Entry not found"
        });
}
const token = crypto.randomBytes(32).toString("hex");
const shareUrl =  `${process.env.FRONTEND_URL}/share-preview/${token}`
const link = new sharelink({
        vaultEntryId: entry._id,
        token: token,
        createdAt: new Date(),
        used: false,
        expiresAt: new Date(Date.now() + 15 * 60 * 1000)
    });
await link.save();
res.json({
    message: "Share link created successfully",
    shareUrl: shareUrl
});
});
expressRouter.get("/share/:token", async (req, res) => {

    const token = req.params.token;

    const link = await sharelink.findOne({
        token: token
    });

    if (!link) {
        return res.status(404).json({
            message: "Share link not found"
        });
    }

    if (link.used) {
        return res.status(400).json({
            message: "Share link already used"
        });
    }

    if (new Date() > link.expiresAt) {
        return res.status(400).json({
            message: "Share link has expired"
        });
    }

    const entry = await vault.findOne({
        _id: link.vaultEntryId
    });

    if (!entry) {
        return res.status(404).json({
            message: "Vault entry not found"
        });
    }

    link.used = true;

    await link.save();

    res.json({
        label: entry.label,
        password: entry.password
    });

});
module.exports = expressRouter;