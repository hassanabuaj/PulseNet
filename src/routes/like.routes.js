import { Router } from "express";
import { z } from "zod";

import * as likeController
    from "../controllers/like.controller.js";

import { authenticate }
    from "../middlewares/auth.middleware.js";

import { asyncHandler }
    from "../utils/async-handler.js";

import { AppError } from "../errors/app.error.js";

const router = Router();

router.param("postId", (req, res, next, postId) => {
    if (!z.string().uuid().safeParse(postId).success) {
        return next(new AppError("Invalid post ID", 400));
    }

    next();
});

router.post(
    "/:postId/likes",
    authenticate,
    asyncHandler(likeController.likePost)
);

router.delete(
    "/:postId/likes",
    authenticate,
    asyncHandler(likeController.unlikePost)
);

router.get(
    "/:postId/likes/count",
    asyncHandler(likeController.getLikesCount)
);

router.get(
    "/:postId/likes/me",
    authenticate,
    asyncHandler(likeController.checkUserLike)
);

export default router;
