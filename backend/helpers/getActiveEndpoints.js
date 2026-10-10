const Endpoint = require("../models/Endpoint.js");
const cache = require("../cache.js");

const getActiveEndpoints = async (userId) => {
    const key = "endpoints:" + userId;

    const cached = cache.get(key);

    if (cached) {
        return cached;
    }

    const endpoints = await Endpoint.find({
        userId: userId,
        active: true
    });

    cache.set(key, endpoints, 5 * 60 * 1000);

    return endpoints;
};

module.exports = getActiveEndpoints;