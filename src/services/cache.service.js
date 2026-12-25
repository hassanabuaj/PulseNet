import { redis } from "../config/redis.js";

export async function getCache(key) {

    try {

        const value = await redis.get(key);

        if (value === null) {
            return null;
        }

        return JSON.parse(value);

    } catch (error) {

        console.error("Cache read failed:", error.message);

        return null;
    }
}

export async function setCache(key, value, ttl = 60) {

    try {

        await redis.set(
            key,
            JSON.stringify(value),
            {
                EX: ttl
            }
        );

    } catch (error) {

        console.error("Cache write failed:", error.message);
    }
}

export async function deleteCache(key) {

    try {

        await redis.del(key);

    } catch (error) {

        console.error("Cache delete failed:", error.message);
    }
}