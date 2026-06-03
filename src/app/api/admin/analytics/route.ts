import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError } from "@/lib/api";

export async function GET(req: Request) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const url = new URL(req.url);
  const websiteId = url.searchParams.get("websiteId");
  const days = parseInt(url.searchParams.get("days") ?? "7");

  const since = new Date();
  since.setDate(since.getDate() - days);

  const where: any = { createdAt: { gte: since } };
  if (websiteId) where.websiteId = websiteId;

  const [visitors, topCountries, topCities, topPages, devices] = await Promise.all([
    prisma.analyticsVisitor.count({ where }),
    prisma.analyticsVisitor.groupBy({
      by: ["country"], where,
      _count: { country: true },
      orderBy: { _count: { country: "desc" } },
      take: 10,
    }),
    prisma.analyticsVisitor.groupBy({
      by: ["city"], where,
      _count: { city: true },
      orderBy: { _count: { city: "desc" } },
      take: 10,
    }),
    prisma.analyticsEvent.groupBy({
      by: ["page"],
      where: { ...(websiteId ? { websiteId } : {}), createdAt: { gte: since } },
      _count: { page: true },
      orderBy: { _count: { page: "desc" } },
      take: 10,
    }),
    prisma.analyticsVisitor.groupBy({
      by: ["device"], where,
      _count: { device: true },
      orderBy: { _count: { device: "desc" } },
    }),
  ]);

  return apiSuccess({ visitors, topCountries, topCities, topPages, devices });
}
