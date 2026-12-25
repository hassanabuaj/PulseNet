import {
    redis,
    connectRedis
} from "../src/config/redis.js";

async function testRedis() {

    try {

        await connectRedis();

        await redis.set("test:username", "hassan", {
            EX: 60
        });

        const username = await redis.get("test:username");

        console.log("Username:", username);

        const ttl = await redis.ttl("test:username");

        console.log("TTL:", ttl);

        await redis.del("test:username");

    } catch (error) {

        console.error("Redis test failed:", error);

        process.exitCode = 1;

    } finally {

        if (redis.isOpen) {
            await redis.quit();
        }

    }
}

testRedis();