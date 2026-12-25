import "dotenv/config";

const redisUrl = new URL(
    process.env.REDIS_URL
);

export const queueConnection = {
    host: redisUrl.hostname,
    port: Number(redisUrl.port || 6379)
};