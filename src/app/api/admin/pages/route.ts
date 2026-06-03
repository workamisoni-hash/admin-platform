import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError, getPagination, paginatedResponse, getRequestIp } from "@/lib/api";
import { createAuditLog } from "@/lib/audit";
import { z } from "zod";

const schema = z.object({
  websiteId: z.string(),
  parentId: z.string().optional().nullable(),
  title: z.string().min(1),
  slug: z.string().min(1),
  type: z.string().optional(),
  status: z.enum(["draft", "published", "inactive"]).optional(),
  metadata: z.string().optional().nullable(),
});

export async function GET(req: Request) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const url = new URL(req.url);
  const { page, limit, skip } = getPagination(url.searchParams);
  const q = url.searchParams.get("q") ?? "";
  const websiteId = url.searchParams.get("websiteId");
  const tenantId = (session.user as any).tenantId;

  const where: any = { deletedAt: null };
  if (websiteId) where.websiteId = websiteId;
  if (q) where.title = { contains: q, mode: "insensitive" };

  const [data, total] = await Promise.all([
    prisma.page.findMany({
      where, skip, take: limit,
      orderBy: { createdAt: "desc" },
      include: { website: { select: { name: true } }, parent: { select: { title: true } } },
    }),
    prisma.page.count({ where }),
  ]);

  return apiSuccess(paginatedResponse(data, total, page, limit));
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError("Validation failed", 400, parsed.error.flatten());

  const existing = await prisma.page.findFirst({
    where: { websiteId: parsed.data.websiteId, slug: parsed.data.slug, deletedAt: null },
  });
  if (existing) return apiError("Slug already exists for this website", 409);

  const page = await prisma.page.create({
    data: {
      ...parsed.data,
      tenantId: (session.user as any).tenantId,
      createdBy: session.user.id,
    },
  });

  await createAuditLog({
    tenantId: (session.user as any).tenantId, userId: session.user.id,
    action: "created", module: "pages", entityId: page.id, entityType: "Page",
    newValue: page, ip: getRequestIp(req),
  });

  return apiSuccess(page, 201);
}
