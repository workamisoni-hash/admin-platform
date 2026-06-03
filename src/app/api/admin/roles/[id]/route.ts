import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError } from "@/lib/api";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  permissions: z.record(z.string(), z.array(z.string())).optional(),
});

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);
  const { id } = await params;
  const role = await prisma.role.findUnique({ where: { id }, include: { _count: { select: { users: true } } } });
  if (!role) return apiError("Not found", 404);
  return apiSuccess(role);
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);
  const { id } = await params;

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError("Validation failed", 400, parsed.error.flatten());

  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) return apiError("Not found", 404);
  if (role.isSystem) return apiError("Cannot modify system roles", 403);

  const updated = await prisma.role.update({ where: { id }, data: parsed.data });
  return apiSuccess(updated);
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);
  const { id } = await params;

  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) return apiError("Not found", 404);
  if (role.isSystem) return apiError("Cannot delete system roles", 403);

  await prisma.role.delete({ where: { id } });
  return apiSuccess({ deleted: true });
}
