import { v2 as cloudinary } from "cloudinary";
import { env } from "../../config/env.js";
import { logger } from "../../config/logger.js";

cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
});

export const CLOUDINARY_STORAGE_LIMIT_BYTES = 6_000_000_000;
export const MANAGED_MEDIA_FOLDER = "subhaakritee/";
export const MANAGED_MEDIA_URL_PREFIX =
  `https://res.cloudinary.com/${env.CLOUDINARY_CLOUD_NAME}/image/upload/`;

const USAGE_CACHE_TTL = 60_000;
const USAGE_FAILURE_TTL = 15_000;
let usageCache = null;
let usageRequest = null;
let usageRetryAfter = 0;

export const getCloudinaryStorageUsage = async () => {
  if (usageCache && Date.now() < usageCache.expiresAt) return usageCache.value;
  if (usageRequest) return usageRequest;
  if (Date.now() < usageRetryAfter) {
    throw new Error("Cloudinary storage usage temporarily unavailable");
  }

  usageRequest = (async () => {
    try {
      const report = await cloudinary.api.usage();
      const usedBytes = report?.storage?.usage;
      const timestamp = Date.parse(report?.last_updated);
      if (!Number.isSafeInteger(usedBytes) || usedBytes < 0 ||
          !Number.isFinite(timestamp) || timestamp > Date.now()) {
        throw new Error("Invalid Cloudinary storage usage report");
      }

      const reportDay = new Date(timestamp);
      reportDay.setUTCHours(0, 0, 0, 0);
      const value = {
        usedBytes,
        reportDay: reportDay.toISOString(),
        reportedAt: new Date(timestamp).toISOString(),
      };
      usageCache = { value, expiresAt: Date.now() + USAGE_CACHE_TTL };
      usageRetryAfter = 0;
      return value;
    } catch (error) {
      usageCache = null;
      usageRetryAfter = Date.now() + USAGE_FAILURE_TTL;
      throw error;
    } finally {
      usageRequest = null;
    }
  })();

  return usageRequest;
};

export const uploadBufferToCloudinary = (buffer, folderName) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: `subhaakritee/${folderName}`,
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          logger.error("Cloudinary upload failed", error);
          return reject(error);
        }
        resolve(result);
      }
    );
    uploadStream.end(buffer);
  });
};

export const deleteFromCloudinary = async (publicId) => {
  if (typeof publicId !== "string" || !publicId.startsWith(MANAGED_MEDIA_FOLDER)) {
    throw new Error("Invalid managed Cloudinary public ID");
  }

  try {
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: "image",
      type: "upload",
      invalidate: true,
    });

    if (result?.result !== "ok" && result?.result !== "not found") {
      throw new Error("Cloudinary did not confirm deletion");
    }

    logger.info(`Cloudinary deletion confirmed: ${publicId} (${result.result})`);
    return result;
  } catch (error) {
    logger.error(`Cloudinary delete failed for ${publicId}`, error);
    throw error;
  }
};