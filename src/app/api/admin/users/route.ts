import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError, getPagination, paginatedResponse, getRequestIp } from "@/lib/api";
import { createAuditLog } from "@/lib/audit";
import { z } from "zod";
import bcrypt from "bcryptjs";

const schema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
  roleId: z.string().optional(),
  status: z.enum(["active", "inactive"]).optional(),
  avatar: z.string().optional().nullable(),
});

export async function GET(req: Request) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const url = new URL(req.url);
  const { page, limit, skip } = getPagination(url.searchParams);
  const q = url.searchParams.get("q") ?? "";
  const tenantId = (session.user as any).tenantId;

  const where: any = { tenantId, deletedAt: null };
  if (q) where.OR = [
    { name: { contains: q, mode: "insensitive" } },
    { email: { contains: q, mode: "insensitive" } },
  ];

  const [data, total] = await Promise.all([
    prisma.user.findMany({
      where, skip, take: limit, orderBy: { createdAt: "desc" },
      select: { id: true, name: true, email: true, status: true, avatar: true, lastLoginAt: true, createdAt: true, role: { select: { name: true, slug: true } } },
    }),
    prisma.user.count({ where }),
  ]);

  return apiSuccess(paginatedResponse(data, total, page, limit));
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError("Validation failed", 400, parsed.error.flatten());

  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (existing) return apiError("Email already in use", 409);

  const hashed = await bcrypt.hash(parsed.data.password, 12);
  const tenantId = (session.user as any).tenantId;

  const user = await prisma.user.create({
    data: {
      ...parsed.data,
      password: hashed,
      tenantId,
      createdBy: session.user.id,
    },
    select: { id: true, name: true, email: true, status: true, avatar: true, createdAt: true },
  });

  await createAuditLog({
    tenantId, userId: session.user.id,
    action: "created", module: "users", entityId: user.id, entityType: "User",
    newValue: { ...user }, ip: getRequestIp(req),
  });

  return apiSuccess(user, 201);
}
