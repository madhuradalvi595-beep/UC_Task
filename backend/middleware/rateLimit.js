const { createLimiter } = require("../rateLimiter.js");

const rateLimit = ({ limit, windowMs, keyFn }) => {
    const check = createLimiter({ limit, windowMs });

    return (req, res, next) => {
        const result = check(keyFn(req));

        if (!result.allowed) {
            res.set("Retry-After", String(result.retryAfterSeconds));
            return res.status(429).json({ message: "Too many requests. Try again later." });
        }

        next();
    };
};

module.exports = rateLimit;