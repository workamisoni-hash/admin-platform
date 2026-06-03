import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError, getPagination, paginatedResponse } from "@/lib/api";
import { z } from "zod";

const schema = z.object({
  websiteId: z.string(),
  title: z.string().min(1),
  slug: z.string().min(1),
  type: z.enum(["full-time", "part-time", "contract", "internship"]).optional(),
  department: z.string().optional(),
  location: z.string().optional(),
  description: z.string().optional(),
  requirements: z.string().optional(),
  status: z.enum(["active", "inactive", "closed"]).optional(),
  closingDate: z.string().optional(),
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
  if (q) where.title = { contains: q, mode: "insensitive" };

  const [data, total] = await Promise.all([
    prisma.job.findMany({
      where, skip, take: limit, orderBy: { createdAt: "desc" },
      include: { website: { select: { name: true } }, _count: { select: { applications: true } } },
    }),
    prisma.job.count({ where }),
  ]);

  return apiSuccess(paginatedResponse(data, total, page, limit));
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError("Validation failed", 400, parsed.error.flatten());

  const job = await prisma.job.create({
    data: {
      ...parsed.data,
      closingDate: parsed.data.closingDate ? new Date(parsed.data.closingDate) : undefined,
      tenantId: (session.user as any).tenantId,
      createdBy: session.user.id,
    },
  });

  return apiSuccess(job, 201);
}
