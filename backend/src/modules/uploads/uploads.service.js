import crypto from "crypto";
import { prisma } from "../../config/db.js";
import { AppError } from "../../shared/errors/AppError.js";
import { StatusCodes } from "http-status-codes";
import { logger } from "../../config/logger.js";
import { uploadBufferToCloudinary, deleteFromCloudinary } from "../../shared/services/cloudinary.service.js";
import { processImageBuffer } from "../../shared/utils/imageProcessor.js";

export const saveUploadedFile = async (file, userId) => {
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
  
  let mainUpload;

  try {
    mainUpload = await uploadBufferToCloudinary(processed.mainBuffer, "main");

    const parts = mainUpload.secure_url.split('/upload/');
    const dynamicThumbUrl = `${parts[0]}/upload/c_fill,w_300,h_300,q_auto,f_auto/${parts[1]}`;

    // Save to Database
    const media = await prisma.media.create({
      data: {
        fileHash,
        filename: mainUpload.public_id,
        originalName: file.originalname,
        mimeType: processed.mimeType,
        size: Number.isInteger(mainUpload.bytes) ? mainUpload.bytes : processed.finalSize,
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

    if (mainUpload?.public_id) await deleteFromCloudinary(mainUpload.public_id);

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
};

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

  return {
    media,
    meta: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit))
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

export const deleteMediaItem = async (id) => {
  const media = await getMediaById(id);

  try {
    if (media.filename) {
      await deleteFromCloudinary(media.filename);
    }
  } catch (error) {
    logger.error(`Failed to delete media ${id} from Cloudinary. Proceeding to delete from DB.`, error);
  }
  
  await prisma.media.delete({ where: { id } });
  
  return { message: "Media deleted successfully" };
};