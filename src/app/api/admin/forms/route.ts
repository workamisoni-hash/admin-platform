import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError, getPagination, paginatedResponse, getRequestIp } from "@/lib/api";
import { createAuditLog } from "@/lib/audit";
import { z } from "zod";

const fieldSchema = z.object({
  label: z.string(), name: z.string(), type: z.string(),
  placeholder: z.string().optional(), required: z.boolean().optional(),
  options: z.any().optional(), validation: z.any().optional(), order: z.number().optional(),
});

const schema = z.object({
  websiteId: z.string(),
  name: z.string().min(1),
  slug: z.string().min(1),
  submitAction: z.enum(["message", "redirect", "email"]).optional(),
  submitMessage: z.string().optional(),
  redirectUrl: z.string().optional(),
  fields: z.array(fieldSchema).optional(),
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
  if (q) where.name = { contains: q, mode: "insensitive" };

  const [data, total] = await Promise.all([
    prisma.form.findMany({
      where, skip, take: limit, orderBy: { createdAt: "desc" },
      include: { fields: { orderBy: { order: "asc" } }, website: { select: { name: true } }, _count: { select: { submissions: true } } },
    }),
    prisma.form.count({ where }),
  ]);

  return apiSuccess(paginatedResponse(data, total, page, limit));
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError("Validation failed", 400, parsed.error.flatten());

  const { fields, ...rest } = parsed.data;

  const form = await prisma.$transaction(async (tx) => {
    const f = await tx.form.create({
      data: { ...rest, tenantId: (session.user as any).tenantId, createdBy: session.user.id },
    });
    if (fields?.length) {
      await tx.formField.createMany({
        data: fields.map((field, i) => ({ ...field, formId: f.id, order: field.order ?? i })),
      });
    }
    return f;
  });

  await createAuditLog({
    tenantId: (session.user as any).tenantId, userId: session.user.id,
    action: "created", module: "forms", entityId: form.id, entityType: "Form",
    newValue: form, ip: getRequestIp(req),
  });

  return apiSuccess(form, 201);
}
