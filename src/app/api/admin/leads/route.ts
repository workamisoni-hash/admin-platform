import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError, getPagination, paginatedResponse, getRequestIp } from "@/lib/api";
import { createAuditLog } from "@/lib/audit";
import { sendNotification } from "@/lib/notifications";
import { z } from "zod";

const schema = z.object({
  websiteId: z.string(),
  name: z.string().min(1),
  email: z.string().email().optional().nullable(),
  phone: z.string().optional().nullable(),
  source: z.string().optional(),
  status: z.enum(["new", "open", "assigned", "converted", "lost", "closed"]).optional(),
  assignedTo: z.string().optional().nullable(),
  department: z.string().optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
});

export async function GET(req: Request) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const url = new URL(req.url);
  const { page, limit, skip } = getPagination(url.searchParams);
  const q = url.searchParams.get("q") ?? "";
  const websiteId = url.searchParams.get("websiteId");
  const status = url.searchParams.get("status");
  const tenantId = (session.user as any).tenantId;

  const where: any = { tenantId, deletedAt: null };
  if (websiteId) where.websiteId = websiteId;
  if (status) where.status = status;
  if (q) where.OR = [
    { name: { contains: q, mode: "insensitive" } },
    { email: { contains: q, mode: "insensitive" } },
    { phone: { contains: q, mode: "insensitive" } },
  ];

  const [data, total] = await Promise.all([
    prisma.lead.findMany({
      where, skip, take: limit, orderBy: { createdAt: "desc" },
      include: {
        website: { select: { name: true } },
        assignedUser: { select: { name: true } },
        notes: { orderBy: { createdAt: "desc" }, take: 1 },
      },
    }),
    prisma.lead.count({ where }),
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

  const lead = await prisma.lead.create({
    data: { ...parsed.data, tenantId, createdBy: session.user.id },
  });

  await sendNotification({
    tenantId, title: "New Lead", message: `New lead: ${lead.name}`, type: "info",
  });

  await createAuditLog({
    tenantId, userId: session.user.id,
    action: "created", module: "crm", entityId: lead.id, entityType: "Lead",
    newValue: lead, ip: getRequestIp(req),
  });

  return apiSuccess(lead, 201);
}
