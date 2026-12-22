import { prisma } from "../../config/db.js";

const publicSelect = {
  id: true, name: true, message: true, rating: true, createdAt: true,
};

export const findPublicCommentableBlog = (slug) => prisma.blog.findFirst({
  where: {
    slug, deletedAt: null, status: "PUBLISHED",
    publishedAt: { lte: new Date() }, commentsEnabled: true,
  },
  select: { id: true },
});

export const findActiveBlog = (id) => prisma.blog.findFirst({
  where: { id, deletedAt: null }, select: { id: true },
});

export const listPublicComments = async (blogId, { page, limit }) => {
  const where = {
    blogId, status: "APPROVED",
    blog: { is: { deletedAt: null, status: "PUBLISHED", publishedAt: { lte: new Date() }, commentsEnabled: true } },
  };
  const [items, stats] = await prisma.$transaction([
    prisma.blogComment.findMany({
      where, select: publicSelect,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * limit, take: limit,
    }),
    prisma.blogComment.aggregate({
      where, _count: { _all: true, rating: true }, _avg: { rating: true },
    }),
  ]);
  return { items, total: stats._count._all, ratingCount: stats._count.rating, averageRating: stats._avg.rating };
};

export const createComment = async (blogId, { name, message, rating }) => prisma.blogComment.create({
  data: { blogId, name, message, rating: rating ?? null, status: "PENDING" },
  select: { id: true, status: true, createdAt: true },
});

export const listAdminComments = async (blogId, { page, limit, status }) => {
  const where = { blogId, ...(status ? { status } : {}), blog: { is: { deletedAt: null } } };
  const [items, total, pendingCount] = await prisma.$transaction([
    prisma.blogComment.findMany({
      where, orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * limit, take: limit,
    }),
    prisma.blogComment.count({ where }),
    prisma.blogComment.count({ where: { blogId, status: "PENDING", blog: { is: { deletedAt: null } } } }),
  ]);
  return { items, total, pendingCount };
};

export const updateCommentStatus = (blogId, commentId, status) => prisma.blogComment.updateMany({
  where: { id: commentId, blogId, blog: { is: { deletedAt: null } } },
  data: { status },
});

export const deleteComment = (blogId, commentId) => prisma.blogComment.deleteMany({
  where: { id: commentId, blogId, blog: { is: { deletedAt: null } } },
});