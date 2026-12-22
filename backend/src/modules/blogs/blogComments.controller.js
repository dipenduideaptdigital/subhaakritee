import { asyncHandler } from "../../shared/utils/asyncHandler.js";
import { sendResponse } from "../../shared/utils/apiResponse.js";
import * as service from "./blogComments.service.js";

export const listPublicComments = asyncHandler(async (req, res) => {
  const result = await service.getPublicComments(req.params.slug, req.query);
  res.set("Cache-Control", "no-store");
  sendResponse({ res, ...result });
});

export const createGuestComment = asyncHandler(async (req, res) => {
  const data = await service.submitGuestComment(req.params.slug, req.body, req.ip);
  sendResponse({ res, statusCode: 201, data, message: "Thank you! Your comment is awaiting moderation." });
});

export const listAdminComments = asyncHandler(async (req, res) => {
  const result = await service.getAdminComments(req.params.id, req.query);
  res.set("Cache-Control", "no-store");
  sendResponse({ res, ...result });
});

export const moderateComment = asyncHandler(async (req, res) => {
  await service.moderateComment(req.params.id, req.params.commentId, req.body.status);
  sendResponse({ res, message: "Comment status updated." });
});

export const deleteComment = asyncHandler(async (req, res) => {
  await service.deleteComment(req.params.id, req.params.commentId);
  sendResponse({ res, message: "Comment deleted successfully." });
});