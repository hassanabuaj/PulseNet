import { redis } from "../config/redis.js";

export async function getFeedCacheKey(
    userId,
    cursor = null,
    limit = 20
) {

    const version =
        await redis.get("feed:version") || "0";

    return `feed:${version}:${userId}:${cursor || "first"}:${limit}`;
}

export async function invalidateFeed() {

    try {

        await redis.incr("feed:version");

    } catch (error) {

        console.error(
            "Feed invalidation failed:",
            error.message
        );
    }
}