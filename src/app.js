import express from "express";
import cors from "cors";

import healthRoutes from "./routes/health.routes.js";

import { requestId } from "./middlewares/request-id.middleware.js";
import { logger } from "./middlewares/logger.middleware.js";
import { notFound } from "./middlewares/not-found.middleware.js";
import { errorHandler } from "./middlewares/error.middleware.js";

const app = express();

app.use(requestId);
app.use(logger);

app.use(cors({
    origin: [
        "http://localhost:5173",
        "http://localhost:4200"
    ],
    credentials: true
}));

app.use(express.json());

app.use("/api/v1/health", healthRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;