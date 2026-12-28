import { prisma } from "../../config/db.js";
import { AppError } from "../../shared/errors/AppError.js";
import { originalTrashValue, rethrowTrashConflict } from "../../shared/utils/contentTrash.js";

export const create = async (data) => {
  return prisma.project.create({ data });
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
    include: { featuredImage: true }
  });
};

export const findBySlug = async (slug) => {
  return prisma.project.findUnique({
    where: { slug, deletedAt: null },
    include: { featuredImage: true }
  });
};

export const update = async (id, data) => {
  return prisma.project.update({
    where: { id, deletedAt: null },
    data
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