import * as repository from "./projects.repository.js";
import { AppError } from "../../shared/errors/AppError.js";
import { generateSlug } from "../../shared/utils/slugify.js"; 
import { prisma } from "../../config/db.js";

const resolveImageId = async (imageUrlOrId, label) => {
  if (!imageUrlOrId || imageUrlOrId.trim() === "") return null;

  const value = imageUrlOrId.trim();
  const activeImage = { deletedAt: null, mimeType: { startsWith: "image/" } };
  let media;
  if (!value.includes("/")) {
    media = await prisma.media.findFirst({
      where: { id: value, ...activeImage },
      select: { id: true },
    });
  } else {
    const urls = [value];
    if (/^https?:\/\//i.test(value)) {
      try {
        urls.push(new URL(value).pathname);
      } catch {
        throw new AppError(`Invalid ${label} URL`, 400);
      }
    }
    media = await prisma.media.findFirst({
      where: { url: { in: urls }, ...activeImage },
      select: { id: true },
    });
  }
  if (!media) throw new AppError(`Invalid or unavailable ${label}. Select an image from the Media Library.`, 400);
  return media.id;
};

const prepareProjectImages = async (input) => {
  const { galleryImageIds, ...data } = input;
  for (const [field, label] of [
    ["featuredImageId", "featured image"],
    ["coverImageId", "cover image"],
    ["innerImageId", "inner image"],
  ]) {
    // Partial PATCH must not clear omitted fields.
    if (data[field] !== undefined) data[field] = await resolveImageId(data[field], label);
  }

  const ids = galleryImageIds === undefined ? undefined : [...new Set(galleryImageIds)];
  if (ids?.length) {
    const media = await prisma.media.findMany({
      where: { id: { in: ids }, deletedAt: null, mimeType: { startsWith: "image/" } },
      select: { id: true },
    });
    if (media.length !== ids.length) {
      throw new AppError("One or more gallery images are unavailable. Select images from the Media Library.", 400);
    }
  }
  return { data, galleryImageIds: ids };
};

const slugConflictMessage = "This slug is already in use by another project";

const rethrowProjectSlugConflict = (error) => {
  if (error.code === "P2002" && String(error.meta?.target).toLowerCase().includes("slug")) {
    throw new AppError(slugConflictMessage, 409);
  }
  throw error;
};

export const createProject = async (data) => {
  let slug = data.slug ? generateSlug(data.slug) : generateSlug(data.title);
  
  const existing = await repository.findBySlug(slug);
  if (existing) {
    if (data.slug) throw new AppError(slugConflictMessage, 409);
    slug = `${slug}-${Date.now().toString().slice(-4)}`;
  }
  
  const images = await prepareProjectImages(data);
  return repository.create({ ...images.data, slug }, images.galleryImageIds).catch(rethrowProjectSlugConflict);
};

export const getProjects = async (query) => {
  const { page, limit, search, category, status, sortBy, sortOrder } = query;
  const skip = (page - 1) * limit;

  const isTrashed = status === "TRASHED";
  const where = { deletedAt: isTrashed ? { not: null } : null };
  if (status && !isTrashed) where.status = status;
  if (category && category !== 'All') where.category = category;
  if (search) {
    where.OR = [
      { title: { contains: search } },
      { location: { contains: search } },
      { client: { contains: search } }
    ];
  }

  const orderBy = isTrashed ? [{ deletedAt: "desc" }, { id: "desc" }] : [{ [sortBy]: sortOrder }, { id: "desc" }];
  const { projects, total } = await repository.findAll({ skip, take: limit, where, orderBy });

  return {
    projects,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
  };
};

export const getProjectById = async (id) => {
  const project = await repository.findById(id);
  if (!project) throw new AppError("Project not found", 404);
  return project;
};

export const getProjectBySlug = async (slug) => {
  const project = await repository.findBySlug(slug);
  if (!project) throw new AppError("Project not found", 404);
  return project;
};

export const updateProject = async (id, data) => {
  await getProjectById(id); // Check if exists

  if (data.slug) {
    data.slug = generateSlug(data.slug);
    const existing = await repository.findBySlug(data.slug);
    if (existing && existing.id !== id) {
      throw new AppError(slugConflictMessage, 409);
    }
  }

  const images = await prepareProjectImages(data);
  return repository.update(id, images.data, images.galleryImageIds).catch(rethrowProjectSlugConflict);
};

export const deleteProject = async (id) => {
  const project = await getProjectById(id);
  return repository.softDeleteProject(project);
};

export const restoreProjectFromTrash = async (id) => repository.restoreTrashedProject(id);

export const permanentlyDeleteProject = async (id) => {
  await repository.permanentlyDeleteTrashedProject(id);
};
