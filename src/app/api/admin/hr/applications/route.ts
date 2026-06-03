import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError, getPagination, paginatedResponse } from "@/lib/api";
import { z } from "zod";

export async function GET(req: Request) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const url = new URL(req.url);
  const { page, limit, skip } = getPagination(url.searchParams);
  const jobId = url.searchParams.get("jobId");
  const status = url.searchParams.get("status");

  const where: any = {};
  if (jobId) where.jobId = jobId;
  if (status) where.status = status;

  const [data, total] = await Promise.all([
    prisma.jobApplication.findMany({
      where, skip, take: limit, orderBy: { createdAt: "desc" },
      include: { job: { select: { title: true, websiteId: true } } },
    }),
    prisma.jobApplication.count({ where }),
  ]);

  return apiSuccess(paginatedResponse(data, total, page, limit));
}

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const body = await req.json();
  const schema = z.object({
    id: z.string(),
    status: z.enum(["applied", "reviewing", "interview", "hired", "rejected"]),
    notes: z.string().optional(),
  });

  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError("Validation failed", 400);

  const app = await prisma.jobApplication.update({
    where: { id: parsed.data.id },
    data: { status: parsed.data.status, notes: parsed.data.notes },
  });

  return apiSuccess(app);
}
