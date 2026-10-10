const createLimiter = ({ limit, windowMs }) => {
    const hits = new Map();

    return (key) => {
        const now = Date.now();
        let entry = hits.get(key);

        
        if (!entry || now >= entry.resetAt) {
            entry = { count: 0, resetAt: now + windowMs };
            hits.set(key, entry);
        }

        entry.count++;

        if (entry.count > limit) {
            const retryAfterSeconds = Math.ceil((entry.resetAt - now) / 1000);
            return { allowed: false, retryAfterSeconds };
        }

        return { allowed: true };
    };
};

module.exports = { createLimiter };