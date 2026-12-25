import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes.js";
import healthRoutes from "./routes/health.routes.js";
import postRoutes from "./routes/post.routes.js";
import likeRoutes from "./routes/like.routes.js";
import commentRoutes from "./routes/comment.routes.js";
import { requestId } from "./middlewares/request-id.middleware.js";
import { logger } from "./middlewares/logger.middleware.js";
import { notFound } from "./middlewares/not-found.middleware.js";
import { errorHandler } from "./middlewares/error.middleware.js";
import cookieParser from "cookie-parser";
import { rateLimit }
    from "./middlewares/rate-limit.middleware.js";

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
app.use(express.json());
app.use(cookieParser());
app.use(
    "/api/v1",
    rateLimit({
        prefix: "global",
        limit: 100,
        windowSeconds: 60
    })
);

app.use("/api/v1/health", healthRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/posts", postRoutes);
app.use("/api/v1/posts", likeRoutes);
app.use("/api/v1", commentRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;