import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError } from "@/lib/api";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const websiteId = url.searchParams.get("websiteId");
  const slug = url.searchParams.get("slug");
  const limit = Math.min(50, parseInt(url.searchParams.get("limit") ?? "10"));
  const page = Math.max(1, parseInt(url.searchParams.get("page") ?? "1"));

  if (!websiteId) return apiError("websiteId required", 400);

  if (slug) {
    const blog = await prisma.blog.findFirst({
      where: { websiteId, slug, status: "published", deletedAt: null },
    });
    if (!blog) return apiError("Blog not found", 404);
    return apiSuccess(blog);
  }

  const skip = (page - 1) * limit;
  const [data, total] = await Promise.all([
    prisma.blog.findMany({
      where: { websiteId, status: "published", deletedAt: null },
      orderBy: { publishedAt: "desc" },
      skip,
      take: limit,
      select: {
        id: true, title: true, slug: true, excerpt: true,
        coverImage: true, publishedAt: true, createdAt: true, metadata: true,
      },
    }),
    prisma.blog.count({ where: { websiteId, status: "published", deletedAt: null } }),
  ]);

  return apiSuccess({ data, total, page, limit, totalPages: Math.ceil(total / limit) });
}
