import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError, getPagination, paginatedResponse, getRequestIp } from "@/lib/api";
import { createAuditLog } from "@/lib/audit";
import { z } from "zod";

const schema = z.object({
  websiteId: z.string(),
  domain: z.string().min(3),
  type: z.enum(["domain", "subdomain"]).optional(),
  isPrimary: z.boolean().optional(),
});

export async function GET(req: Request) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const url = new URL(req.url);
  const { page, limit, skip } = getPagination(url.searchParams);
  const websiteId = url.searchParams.get("websiteId");
  const q = url.searchParams.get("q") ?? "";

  const where: any = { deletedAt: null };
  if (websiteId) where.websiteId = websiteId;
  if (q) where.domain = { contains: q, mode: "insensitive" };

  const [data, total] = await Promise.all([
    prisma.domain.findMany({
      where, skip, take: limit, orderBy: { createdAt: "desc" },
      include: { website: { select: { name: true } }, verifications: { orderBy: { createdAt: "desc" }, take: 1 } },
    }),
    prisma.domain.count({ where }),
  ]);

  return apiSuccess(paginatedResponse(data, total, page, limit));
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError("Validation failed", 400, parsed.error.flatten());

  const existing = await prisma.domain.findFirst({ where: { domain: parsed.data.domain, deletedAt: null } });
  if (existing) return apiError("Domain already registered", 409);

  const domain = await prisma.$transaction(async (tx) => {
    const d = await tx.domain.create({
      data: {
        ...parsed.data,
        tenantId: (session.user as any).tenantId,
        status: "pending",
        createdBy: session.user.id,
      },
    });
    await tx.domainVerification.create({
      data: { domainId: d.id, type: "dns", status: "pending" },
    });
    return d;
  });

  await createAuditLog({
    tenantId: (session.user as any).tenantId, userId: session.user.id,
    action: "created", module: "domains", entityId: domain.id, entityType: "Domain",
    newValue: domain, ip: getRequestIp(req),
  });

  return apiSuccess(domain, 201);
}
