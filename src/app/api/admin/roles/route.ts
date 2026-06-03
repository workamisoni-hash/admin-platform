import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError, getPagination, paginatedResponse } from "@/lib/api";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
  description: z.string().optional(),
  permissions: z.record(z.string(), z.array(z.string())).optional(),
});

export async function GET(req: Request) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const url = new URL(req.url);
  const { page, limit, skip } = getPagination(url.searchParams);
  const tenantId = (session.user as any).tenantId;

  const where = { tenantId };
  const [data, total] = await Promise.all([
    prisma.role.findMany({ where, skip, take: limit, orderBy: { createdAt: "desc" }, include: { _count: { select: { users: true } } } }),
    prisma.role.count({ where }),
  ]);

  return apiSuccess(paginatedResponse(data, total, page, limit));
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError("Validation failed", 400, parsed.error.flatten());

  const tenantId = (session.user as any).tenantId;

  const existing = await prisma.role.findFirst({ where: { tenantId, slug: parsed.data.slug } });
  if (existing) return apiError("Role slug already exists", 409);

  const role = await prisma.role.create({
    data: { ...parsed.data, tenantId, permissions: JSON.stringify(parsed.data.permissions ?? {}), createdBy: session.user.id },
  });

  return apiSuccess(role, 201);
}
