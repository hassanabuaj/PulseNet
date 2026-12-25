import "dotenv/config";

import app from "./app.js";

import { pool } from "./config/database.js";

import { connectRedis } from "./config/redis.js";

const PORT = Number(process.env.PORT) || 3000;

async function startServer() {

    try {

        // Connect to PostgreSQL
        await pool.query("SELECT 1");

        console.log("PostgreSQL connected successfully");

        // Connect to Redis
        await connectRedis();

        // Start Express server
        app.listen(PORT, () => {

            console.log(
                `Server running on port ${PORT}`
            );

        });

    } catch (error) {

        console.error("Server startup failed:", error);

        process.exit(1);

    }
}

startServer();