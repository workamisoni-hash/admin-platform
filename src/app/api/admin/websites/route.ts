import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError, getPagination, paginatedResponse, getRequestIp } from "@/lib/api";
import { createAuditLog } from "@/lib/audit";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
  businessType: z.string().optional(),
  theme: z.string().optional(),
  status: z.enum(["active", "inactive"]).optional(),
});

export async function GET(req: Request) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const url = new URL(req.url);
  const { page, limit, skip } = getPagination(url.searchParams);
  const q = url.searchParams.get("q") ?? "";
  const tenantId = (session.user as any).tenantId;

  const where = {
    tenantId,
    deletedAt: null,
    ...(q ? { name: { contains: q, mode: "insensitive" as const } } : {}),
  };

  const [data, total] = await Promise.all([
    prisma.website.findMany({
      where, skip, take: limit,
      orderBy: { createdAt: "desc" },
      include: { modules: true, domains: { where: { isPrimary: true }, take: 1 } },
    }),
    prisma.website.count({ where }),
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
  const userId = session.user.id;

  const existing = await prisma.website.findFirst({
    where: { tenantId, slug: parsed.data.slug, deletedAt: null },
  });
  if (existing) return apiError("Slug already in use", 409);

  const website = await prisma.$transaction(async (tx) => {
    const w = await tx.website.create({
      data: {
        tenantId,
        name: parsed.data.name,
        slug: parsed.data.slug,
        businessType: parsed.data.businessType,
        theme: parsed.data.theme ?? "default",
        status: parsed.data.status ?? "active",
        createdBy: userId,
      },
    });
    // Enable default modules
    const defaultModules = ["cms", "page-builder", "menu-builder", "form-builder", "crm", "analytics", "seo", "media"];
    await tx.websiteModule.createMany({
      data: defaultModules.map((m) => ({ websiteId: w.id, module: m, enabled: true })),
    });
    return w;
  });

  await createAuditLog({ tenantId, userId, action: "created", module: "websites", entityId: website.id, entityType: "Website", newValue: website, ip: getRequestIp(req) });

  return apiSuccess(website, 201);
}
