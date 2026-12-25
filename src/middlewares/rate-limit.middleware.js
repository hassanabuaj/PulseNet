import { randomUUID } from "node:crypto";

import { redis } from "../config/redis.js";

const script = `
    local key = KEYS[1]

    local time = redis.call("TIME")
    local now =
        tonumber(time[1]) * 1000 +
        math.floor(tonumber(time[2]) / 1000)

    local window = tonumber(ARGV[1])
    local limit = tonumber(ARGV[2])
    local requestId = ARGV[3]

    redis.call(
        "ZREMRANGEBYSCORE",
        key,
        "-inf",
        now - window
    )

    local count = redis.call("ZCARD", key)

    if count >= limit then
        return 0
    end

    redis.call(
        "ZADD",
        key,
        now,
        requestId
    )

    redis.call("PEXPIRE", key, window)

    return 1
`;

export function rateLimit({
    prefix,
    limit,
    windowSeconds = 60,
    keyGenerator = req => req.ip
}) {

    return async function (req, res, next) {

        try {

            const identifier = keyGenerator(req);

            const key =
                `rate:${prefix}:${identifier}`;

            const allowed = await redis.eval(
                script,
                {
                    keys: [key],
                    arguments: [
                        String(windowSeconds * 1000),
                        String(limit),
                        randomUUID()
                    ]
                }
            );

            if (allowed !== 1) {

                res.set(
                    "Retry-After",
                    String(windowSeconds)
                );

                return res.status(429).json({
                    success: false,
                    message: "Too many requests"
                });
            }

            next();

        } catch (error) {

            console.error(
                "Rate limiter failed:",
                error.message
            );

            return res.status(503).json({
                success: false,
                message: "Service temporarily unavailable"
            });
        }
    };
}