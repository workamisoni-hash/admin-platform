import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError, getPagination, paginatedResponse } from "@/lib/api";

export async function GET(req: Request) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const url = new URL(req.url);
  const { page, limit, skip } = getPagination(url.searchParams);
  const tenantId = (session.user as any).tenantId;

  const where: any = { tenantId };
  const unreadOnly = url.searchParams.get("unread") === "true";
  if (unreadOnly) where.read = false;

  const [data, total] = await Promise.all([
    prisma.notification.findMany({ where, skip, take: limit, orderBy: { createdAt: "desc" } }),
    prisma.notification.count({ where }),
  ]);

  return apiSuccess(paginatedResponse(data, total, page, limit));
}

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const body = await req.json();
  const tenantId = (session.user as any).tenantId;

  if (body.markAllRead) {
    await prisma.notification.updateMany({ where: { tenantId, read: false }, data: { read: true } });
    return apiSuccess({ updated: true });
  }

  if (body.id) {
    await prisma.notification.update({ where: { id: body.id }, data: { read: true } });
    return apiSuccess({ updated: true });
  }

  return apiError("Invalid request", 400);
}
