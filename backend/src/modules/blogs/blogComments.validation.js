import { z } from "zod";

const pagination = {
  page: z.coerce.number().int().min(1).max(10000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
};

export const blogCommentQuerySchema = z.object(pagination);
export const adminBlogCommentQuerySchema = z.object({
  ...pagination,
  status: z.enum(["PENDING", "APPROVED", "REJECTED"]).optional(),
});

export const blogCommentParamSchema = z.object({
  id: z.string().cuid(),
  commentId: z.string().cuid(),
});

export const createBlogCommentSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(100),
  message: z.string().trim().min(3, "Please write at least 3 characters.").max(2000),
  rating: z.number().int().min(1).max(5).nullable().optional(),
  recaptchaToken: z.string().min(1).max(4096).optional(),
}).strict();

export const moderateBlogCommentSchema = z.object({
  status: z.enum(["PENDING", "APPROVED", "REJECTED"]),
}).strict();