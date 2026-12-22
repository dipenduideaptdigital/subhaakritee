import { StatusCodes } from "http-status-codes";
import { AppError } from "../../shared/errors/AppError.js";
import { verifyRecaptchaToken } from "../../shared/services/recaptcha.service.js";
import * as repo from "./blogComments.repository.js";

const pagination = (total, { page, limit }) => ({
  total, page, limit, totalPages: Math.ceil(total / limit),
});

const requirePublicBlog = async (slug) => {
  const blog = await repo.findPublicCommentableBlog(slug);
  if (!blog) throw new AppError("Comments and reviews are unavailable for this article.", StatusCodes.NOT_FOUND);
  return blog;
};

const requireAdminBlog = async (id) => {
  if (!(await repo.findActiveBlog(id))) {
    throw new AppError("Blog post not found.", StatusCodes.NOT_FOUND);
  }
};

export const getPublicComments = async (slug, query) => {
  const blog = await requirePublicBlog(slug);
  const { items, total, ratingCount, averageRating } = await repo.listPublicComments(blog.id, query);
  return {
    data: { items, summary: { total, ratingCount, averageRating } },
    meta: pagination(total, query),
  };
};

export const submitGuestComment = async (slug, payload, clientIp) => {
  const blog = await requirePublicBlog(slug);
  if (process.env.NODE_ENV === "production" || process.env.RECAPTCHA_SECRET_KEY) {
    if (!payload.recaptchaToken) {
      throw new AppError("Please complete the security verification.", StatusCodes.BAD_REQUEST);
    }
    await verifyRecaptchaToken(payload.recaptchaToken, clientIp);
  }
  const current = await requirePublicBlog(slug);
  if (current.id !== blog.id) throw new AppError("This article changed. Please reload.", StatusCodes.CONFLICT);
  return repo.createComment(blog.id, payload);
};

export const getAdminComments = async (id, query) => {
  await requireAdminBlog(id);
  const { items, total, pendingCount } = await repo.listAdminComments(id, query);
  return { data: { items, pendingCount }, meta: pagination(total, query) };
};

export const moderateComment = async (id, commentId, status) => {
  await requireAdminBlog(id);
  const result = await repo.updateCommentStatus(id, commentId, status);
  if (result.count === 0) throw new AppError("Comment not found on this blog.", StatusCodes.NOT_FOUND);
};

export const deleteComment = async (id, commentId) => {
  await requireAdminBlog(id);
  const result = await repo.deleteComment(id, commentId);
  if (result.count === 0) throw new AppError("Comment not found on this blog.", StatusCodes.NOT_FOUND);
};