const express = require("express");
const mongoose = require("mongoose");
const Endpoint = require("../models/Endpoint.js");
const middleware = require("../middleware/Middleware.js");
const router = express.Router();
const cache = require("../cache.js");
const validUrl = (url) =>
    typeof url === "string" &&
    (url.startsWith("http://") || url.startsWith("https://"));

router.post("/endpoints", middleware, async (req, res) => {
    if (!validUrl(req.body.url)) {
        return res.status(400).json({ message: "URL must start with http:// or https://" });
    }
    const endpoint = await Endpoint.create({
        userId: req.user.id,
        url: req.body.url
    });
    res.status(201).json(endpoint);
    cache.del("endpoints:" + req.user.id);
});
router.get("/endpoints", middleware, async (req, res) => {
    const endpoints = await Endpoint.find({ userId: req.user.id });
    res.json(endpoints);
});

router.patch("/endpoints/:id", middleware, async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: "Invalid endpoint ID" });
    }

    const updates = {};
    if (req.body.url !== undefined) {
        if (!validUrl(req.body.url)) {
            return res.status(400).json({ message: "URL must start with http:// or https://" });
        }
        updates.url = req.body.url;
    }
    if (req.body.active !== undefined) {
        if (typeof req.body.active !== "boolean") {
            return res.status(400).json({ message: "active must be true or false" });
        }
        updates.active = req.body.active;
    }

    const endpoint = await Endpoint.findOneAndUpdate(
        { _id: req.params.id, userId: req.user.id },
        updates,
        { new: true }
    );

    if (!endpoint) {
        return res.status(404).json({ message: "Endpoint not found" });
    }
    res.json(endpoint);
    cache.del("endpoints:" + req.user.id);
});

router.delete("/endpoints/:id", middleware, async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: "Invalid endpoint ID" });
    }

    const endpoint = await Endpoint.findOneAndDelete({
        _id: req.params.id,
        userId: req.user.id
    });

    if (!endpoint) {
        return res.status(404).json({ message: "Endpoint not found" });
    }
    res.json({ message: "Endpoint deleted" });
    cache.del("endpoints:" + req.user.id);
});

module.exports = router;