import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError } from "@/lib/api";
import { z } from "zod";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);
  const { id } = await params;
  const form = await prisma.form.findFirst({ where: { id, deletedAt: null }, include: { fields: { orderBy: { order: "asc" } } } });
  if (!form) return apiError("Not found", 404);
  return apiSuccess(form);
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);
  const { id } = await params;

  const body = await req.json();
  const schema = z.object({
    name: z.string().optional(),
    submitAction: z.string().optional(),
    submitMessage: z.string().optional(),
    status: z.string().optional(),
    fields: z.array(z.any()).optional(),
  });

  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError("Validation failed", 400);

  const { fields, ...rest } = parsed.data;

  const form = await prisma.$transaction(async (tx) => {
    const f = await tx.form.update({ where: { id }, data: { ...rest, updatedBy: session.user.id } });
    if (fields) {
      await tx.formField.deleteMany({ where: { formId: id } });
      if (fields.length) {
        await tx.formField.createMany({ data: fields.map((field: any, i: number) => ({ ...field, formId: id, order: field.order ?? i })) });
      }
    }
    return f;
  });

  return apiSuccess(form);
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);
  const { id } = await params;
  await prisma.form.update({ where: { id }, data: { deletedAt: new Date() } });
  return apiSuccess({ deleted: true });
}
