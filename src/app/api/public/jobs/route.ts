import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError } from "@/lib/api";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const websiteId = url.searchParams.get("websiteId");
  const slug = url.searchParams.get("slug");
  const department = url.searchParams.get("department");
  const type = url.searchParams.get("type");

  if (!websiteId) return apiError("websiteId required", 400);

  if (slug) {
    const job = await prisma.job.findFirst({
      where: { websiteId, slug, status: "active", deletedAt: null },
    });
    if (!job) return apiError("Job not found", 404);
    return apiSuccess(job);
  }

  const where: any = { websiteId, status: "active", deletedAt: null };
  if (department) where.department = department;
  if (type) where.type = type;

  const jobs = await prisma.job.findMany({
    where,
    orderBy: { createdAt: "desc" },
    select: {
      id: true, title: true, slug: true, type: true,
      department: true, location: true, closingDate: true, createdAt: true,
    },
  });

  return apiSuccess(jobs);
}
