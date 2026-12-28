// shared/utils/imageProcessor.js
import sharp from "sharp";
import crypto from "crypto";
import { AppError } from "../errors/AppError.js";
import { StatusCodes } from "http-status-codes";

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_IMAGE_PIXELS = 25_000_000;
const SUPPORTED_FORMATS = {
  jpeg: { mimeType: "image/jpeg", extension: "jpg" },
  png: { mimeType: "image/png", extension: "png" },
  webp: { mimeType: "image/webp", extension: "webp" },
};

export const processImageBuffer = async (buffer) => {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw new AppError("No valid image provided.", StatusCodes.BAD_REQUEST);
  }
  if (buffer.length > MAX_IMAGE_BYTES) {
    throw new AppError("Image exceeds the 10 MB upload limit.", 413);
  }

  let metadata;
  try {
    metadata = await sharp(buffer, { limitInputPixels: MAX_IMAGE_PIXELS }).metadata();
  } catch (error) {
    if (/pixel limit/i.test(error.message || "")) {
      throw new AppError(`Image resolution exceeds the ${MAX_IMAGE_PIXELS / 1_000_000} megapixel limit.`, 413);
    }
    throw new AppError("Invalid or unreadable image. Use JPG, PNG or WEBP.", StatusCodes.BAD_REQUEST);
  }

  const format = SUPPORTED_FORMATS[metadata.format];
  if (!format) {
    throw new AppError("Invalid image format. Only JPG, PNG and WEBP are allowed.", StatusCodes.UNSUPPORTED_MEDIA_TYPE);
  }
  if (!metadata.width || !metadata.height) {
    throw new AppError("Image dimensions are unavailable.", StatusCodes.BAD_REQUEST);
  }
  if (metadata.width * metadata.height > MAX_IMAGE_PIXELS) {
    throw new AppError(`Image resolution exceeds the ${MAX_IMAGE_PIXELS / 1_000_000} megapixel limit.`, 413);
  }

  return {
    filename: `${crypto.randomBytes(16).toString("hex")}.${format.extension}`,
    mainBuffer: buffer,
    finalSize: buffer.length,
    mimeType: format.mimeType,
  };
};