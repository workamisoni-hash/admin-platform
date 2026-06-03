import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError } from "@/lib/api";

export async function GET() {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const tenantId = (session.user as any).tenantId;

  const [
    totalWebsites, activeDomains, totalLeads,
    totalSubmissions, recentLeads, recentActivity,
    topPages, totalUsers,
  ] = await Promise.all([
    prisma.website.count({ where: { tenantId, deletedAt: null } }),
    prisma.domain.count({ where: { tenantId, status: "connected", deletedAt: null } }),
    prisma.lead.count({ where: { tenantId, deletedAt: null } }),
    prisma.formSubmission.count({ where: { tenantId } }),
    prisma.lead.findMany({
      where: { tenantId, deletedAt: null },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { website: { select: { name: true } } },
    }),
    prisma.activityLog.findMany({
      where: { tenantId },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: { user: { select: { name: true } } },
    }),
    prisma.analyticsEvent.groupBy({
      by: ["page"],
      where: { website: { tenantId } },
      _count: { page: true },
      orderBy: { _count: { page: "desc" } },
      take: 5,
    }),
    prisma.user.count({ where: { tenantId, deletedAt: null } }),
  ]);

  return apiSuccess({
    kpis: { totalWebsites, activeDomains, totalLeads, totalSubmissions, totalUsers },
    recentLeads,
    recentActivity,
    topPages,
  });
}
