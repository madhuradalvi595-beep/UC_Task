
const Redis = require("ioredis");
const { connection } = require("./queue");

const redis = new Redis({
    ...connection,
    maxRetriesPerRequest: null
});

const rateLimitScript = `
    local count = tonumber(redis.call("GET", KEYS[1]) or "0")
    local maxRps = tonumber(ARGV[1])
    local window = tonumber(ARGV[2])

    if count >= maxRps then
        local ttl = redis.call("PTTL", KEYS[1])
        return {0, ttl}
    end

    count = redis.call("INCR", KEYS[1])

    if count == 1 then
        redis.call("PEXPIRE", KEYS[1], window)
    end

    local ttl = redis.call("PTTL", KEYS[1])

    return {1, ttl}
`;

const checkRateLimit = async (endpointId, maxRps) => {

    const key = endpointId.toString();

    const result = await redis.eval(
        rateLimitScript,
        1,
        key,
        maxRps,
        1000
    );

    const allowed = result[0];
    const remainingTime = result[1];

    if (allowed === 1) {
        return {
            allowed: true,
            delay: 0
        };
    }

    return {
        allowed: false,
        delay: Math.max(remainingTime, 1)
    };
};

module.exports = { checkRateLimit };
