import crypto from "crypto";
import { prisma } from "../../config/db.js";
import { AppError } from "../../shared/errors/AppError.js";
import { StatusCodes } from "http-status-codes";
import { logger } from "../../config/logger.js";
import {
  uploadBufferToCloudinary,
  deleteFromCloudinary,
  getCloudinaryStorageUsage,
  CLOUDINARY_STORAGE_LIMIT_BYTES,
  MANAGED_MEDIA_FOLDER,
  MANAGED_MEDIA_URL_PREFIX,
} from "../../shared/services/cloudinary.service.js";
import { processImageBuffer } from "../../shared/utils/imageProcessor.js";

let mediaMutationQueue = Promise.resolve();
let uncertainUploadBytes = 0;

const withMediaMutationLock = (task) => {
  const result = mediaMutationQueue.then(task);
  mediaMutationQueue = result.catch(() => {});
  return result;
};

const managedMediaWhere = {
  OR: [
    { filename: { startsWith: MANAGED_MEDIA_FOLDER } },
    { url: { startsWith: MANAGED_MEDIA_URL_PREFIX } },
  ],
};

const getStorageStatus = async () => {
  const limitBytes = CLOUDINARY_STORAGE_LIMIT_BYTES;
  try {
    const report = await getCloudinaryStorageUsage();
    const [originals, recent] = await Promise.all([
      prisma.media.aggregate({
        where: managedMediaWhere,
        _sum: { size: true },
      }),
      prisma.media.aggregate({
        where: {
          ...managedMediaWhere,
          createdAt: { gte: new Date(report.reportDay) },
        },
        _sum: { size: true },
      }),
    ]);

    const originalsBytes = originals._sum.size ?? 0;
    const recentBytes = recent._sum.size ?? 0;
    const usedBytes = Math.max(originalsBytes, report.usedBytes + recentBytes) +
      uncertainUploadBytes;

    return {
      status: usedBytes >= limitBytes ? "full" : "available",
      usedBytes,
      reportedBytes: report.usedBytes,
      remainingBytes: Math.max(0, limitBytes - usedBytes),
      limitBytes,
      reportedAt: report.reportedAt,
    };
  } catch (error) {
    logger.error({ reason: error.message }, "Cloudinary storage check unavailable");
    return {
      status: "unavailable",
      usedBytes: null,
      reportedBytes: null,
      remainingBytes: null,
      limitBytes,
      reportedAt: null,
    };
  }
};

const assertStorageAvailable = (storage, bytes) => {
  if (storage.status === "unavailable") {
    throw new AppError("Cloudinary storage usage is unavailable. Please try again later.", 503);
  }
  if (storage.status === "full" || bytes > storage.remainingBytes) {
    throw new AppError("Maximum 6 GB storage limit reached, or this image exceeds the available storage. Delete unused images and wait for usage to refresh.", 409);
  }
};

export const saveUploadedFile = (file, userId) => withMediaMutationLock(async () => {
  if (!file || !file.buffer) {
    throw new AppError("No file buffer provided", StatusCodes.BAD_REQUEST);
  }

  const fileHash = crypto.createHash("sha256")
    .update("original-image-v1:")
    .update(file.buffer)
    .digest("hex");

  const existingMedia = await prisma.media.findUnique({
    where: { fileHash }
  });

  if (existingMedia) {
    if (existingMedia.deletedAt) {
      return await prisma.media.update({
        where: { id: existingMedia.id },
        data: { deletedAt: null }
      });
    }
    return existingMedia;
  }

  const processed = await processImageBuffer(file.buffer);

  const storage = await getStorageStatus();
  const uploadBytes = processed.mainBuffer.length;
  assertStorageAvailable(storage, uploadBytes);

  let mainUpload;

  try {
    mainUpload = await uploadBufferToCloudinary(processed.mainBuffer, "main");

    const storedBytes = Number.isSafeInteger(mainUpload.bytes) && mainUpload.bytes > 0
      ? mainUpload.bytes : uploadBytes;
    assertStorageAvailable(storage, storedBytes);

    const parts = mainUpload.secure_url.split('/upload/');
    const dynamicThumbUrl = `${parts[0]}/upload/c_fill,w_300,h_300,q_auto,f_auto/${parts[1]}`;

    // Save to Database
    const media = await prisma.media.create({
      data: {
        fileHash,
        filename: mainUpload.public_id,
        originalName: file.originalname,
        mimeType: processed.mimeType,
        size: storedBytes,
        width: mainUpload.width,
        height: mainUpload.height,
        url: mainUpload.secure_url,
        thumbnailUrl: dynamicThumbUrl,
        uploadedById: userId,
      },
    });

    return media;
  } catch (error) {
    const providerStatus = Number(error.http_code ?? error.statusCode ?? error.status);
    logger.error({
      phase: mainUpload ? "database" : "cloudinary",
      originalName: file.originalname,
      uploadBytes: processed.finalSize,
      providerStatus: Number.isFinite(providerStatus) ? providerStatus : undefined,
      reason: error.message,
    }, "Media upload failed");

    if (mainUpload?.public_id) {
      try {
        await deleteFromCloudinary(mainUpload.public_id);
      } catch (cleanupError) {
        uncertainUploadBytes += Number.isSafeInteger(mainUpload.bytes) && mainUpload.bytes > 0
          ? mainUpload.bytes : uploadBytes;
        logger.error({
          publicId: mainUpload.public_id,
          reason: cleanupError.message,
        }, "Cloudinary upload rollback failed; reconcile this asset manually");
      }
    }

    if (error instanceof AppError) throw error;

    if (!mainUpload) {
      const tooLarge = providerStatus === 413 ||
        /file size too large|image size too large|maximum file size|file size exceeds|payload too large/i.test(error.message || "");
      if (tooLarge) {
        throw new AppError("Cloudinary rejected the image size. Check your account upload limits.", 413);
      }
      throw new AppError("Image reached the backend, but Cloudinary upload failed. Check server logs.", 502);
    }

    throw new AppError("Failed to save media metadata to the database.", StatusCodes.INTERNAL_SERVER_ERROR);
  }
});

export const saveMultipleFiles = async (files, userId) => {
  if (!files || files.length === 0) {
    throw new AppError("No files provided", StatusCodes.BAD_REQUEST);
  }

  const savedMedia = [];
  let firstFailure;
  for (const file of files) {
    try {
      const media = await saveUploadedFile(file, userId);
      savedMedia.push(media);
    } catch (error) {
      firstFailure ??= error;
      logger.error({
        originalName: file.originalname,
        statusCode: error.statusCode,
        reason: error.message,
      }, "Bulk image upload: file failed");
    }
  }
  if (!savedMedia.length && firstFailure) throw firstFailure;
  return savedMedia;
};

export const getMediaList = async (query) => {
  const { page = 1, limit = 20, search } = query;
  const skip = (Number(page) - 1) * Number(limit);

  const where = { deletedAt: null };

  if (search && search.trim() !== "") {
    where.originalName = { 
      contains: search.trim() 
    };
  }

  const [media, total] = await Promise.all([
    prisma.media.findMany({
      where,
      skip,
      take: Number(limit),
      orderBy: { createdAt: "desc" },
      include: {
        uploadedBy: { select: { name: true, email: true } }
      }
    }),
    prisma.media.count({ where })
  ]);

  const storage = await getStorageStatus();

  return {
    media,
    meta: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
      storage
    }
  };
};

export const getMediaById = async (id) => {
  const media = await prisma.media.findUnique({
    where: { id, deletedAt: null },
    include: { uploadedBy: { select: { name: true, email: true } } }
  });

  if (!media) throw new AppError("Media not found", StatusCodes.NOT_FOUND);
  return media;
};

export const deleteMediaItem = (id) => withMediaMutationLock(async () => {
  const media = await getMediaById(id);

  if (!media.filename?.startsWith(MANAGED_MEDIA_FOLDER) ||
      !media.url?.startsWith(MANAGED_MEDIA_URL_PREFIX)) {
    throw new AppError("This image is not a verified Subhaakritee Cloudinary asset. Check its original storage before deleting.", 409);
  }

  try {
    await deleteFromCloudinary(media.filename);
  } catch (error) {
    logger.error({ id, reason: error.message }, "Cloudinary deletion failed; media record retained");
    throw new AppError("Cloudinary deletion failed. The media record was retained. Please try again.", 502);
  }

  await prisma.media.delete({ where: { id } });

  return { message: "Media deleted successfully" };
});