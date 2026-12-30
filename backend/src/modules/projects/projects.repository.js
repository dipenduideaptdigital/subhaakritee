import { prisma } from "../../config/db.js";
import { AppError } from "../../shared/errors/AppError.js";
import { originalTrashValue, rethrowTrashConflict } from "../../shared/utils/contentTrash.js";

const projectDetailInclude = {
  featuredImage: true,
  coverImage: true,
  innerImage: true,
  galleryImages: {
    include: { media: true },
    orderBy: { sortOrder: "asc" },
  },
};

const saveGallery = async (tx, projectId, imageIds) => {
  await tx.projectGalleryImage.deleteMany({ where: { projectId } });
  if (imageIds.length > 0) {
    await tx.projectGalleryImage.createMany({
      data: imageIds.map((mediaId, sortOrder) => ({ projectId, mediaId, sortOrder })),
    });
  }
};

export const create = async (data, galleryImageIds = []) => {
  return prisma.$transaction(async (tx) => {
    const project = await tx.project.create({ data });
    if (galleryImageIds.length > 0) await saveGallery(tx, project.id, galleryImageIds);
    return tx.project.findUnique({ where: { id: project.id }, include: projectDetailInclude });
  });
};

export const findAll = async ({ skip, take, where, orderBy }) => {
  const [projects, total] = await Promise.all([
    prisma.project.findMany({
      skip,
      take,
      where,
      orderBy,
      include: { featuredImage: true }
    }),
    prisma.project.count({ where })
  ]);
  return { projects, total };
};

export const findById = async (id) => {
  return prisma.project.findUnique({
    where: { id, deletedAt: null },
    include: projectDetailInclude
  });
};

export const findBySlug = async (slug) => {
  return prisma.project.findUnique({
    where: { slug, deletedAt: null },
    include: projectDetailInclude
  });
};

export const update = async (id, data, galleryImageIds) => {
  return prisma.$transaction(async (tx) => {
    // Update the parent first, so the project and gallery are saved together.
    await tx.project.update({ where: { id, deletedAt: null }, data });
    // Undefined = leave gallery unchanged; [] = intentionally clear it.
    if (galleryImageIds !== undefined) {
      await saveGallery(tx, id, galleryImageIds);
    }
    return tx.project.findUnique({ where: { id }, include: projectDetailInclude });
  });
};

export const softDeleteProject = async (project) => {
  const timestamp = Date.now();
  return prisma.project.update({
    where: { id: project.id, deletedAt: null },
    data: {
      slug: `${project.slug}__deleted__${timestamp}`,
      deletedAt: new Date(timestamp),
      status: "ARCHIVED",
    },
  });
};

export const restoreTrashedProject = async (id) => {
  try {
    return await prisma.$transaction(async (tx) => {
      const project = await tx.project.findFirst({ where: { id, deletedAt: { not: null } } });
      if (!project) throw new AppError("Trashed project not found.", 404);
      const slug = originalTrashValue(project.slug);
      const collision = await tx.project.findFirst({ where: { slug, id: { not: id } }, select: { id: true } });
      if (collision) throw new AppError("The original project URL is in use. Free it before restoring.", 409);
      return tx.project.update({
        where: { id, deletedAt: { not: null } },
        data: { slug, deletedAt: null, status: "DRAFT" },
        include: { featuredImage: true },
      });
    });
  } catch (error) {
    rethrowTrashConflict(error);
  }
};

export const permanentlyDeleteTrashedProject = async (id) => {
  try {
    return await prisma.project.delete({ where: { id, deletedAt: { not: null } } });
  } catch (error) {
    rethrowTrashConflict(error);
  }
};