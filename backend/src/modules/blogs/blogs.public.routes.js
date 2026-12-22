import { Router } from "express";
import { validate } from "../../shared/middlewares/validate.middleware.js";
import { blogQuerySchema, blogSlugParamSchema, blogPreviewTokenParamSchema } from "./blogs.validation.js";
import * as controller from "./blogs.controller.js";
import * as commentsController from "./blogComments.controller.js";
import { blogCommentQuerySchema, createBlogCommentSchema } from "./blogComments.validation.js";
import rateLimit from "express-rate-limit";

const router = Router();

router.get("/", validate(blogQuerySchema, "query"), controller.getPublicBlogsGridController);
//router.get("/preview/:token", validate(blogPreviewTokenParamSchema, "params"), controller.resolvePublicBlogPreviewController);
router.post("/preview/resolve", validate(blogPreviewTokenParamSchema, "body"), controller.resolvePublicBlogPreviewController);

router.get("/categories", controller.getAllCategoriesController);
router.get("/tags", controller.getAllTagsController);

const commentSubmissionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many comments. Please try again in 15 minutes." },
});

router.get("/:slug/comments", validate(blogSlugParamSchema, "params"), validate(blogCommentQuerySchema, "query"), commentsController.listPublicComments);
router.post("/:slug/comments", commentSubmissionLimiter, validate(blogSlugParamSchema, "params"), validate(createBlogCommentSchema, "body"), commentsController.createGuestComment);

router.get("/:slug", validate(blogSlugParamSchema, "params"), controller.getPublicSingleBlogDetailsController);

export default router;