import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError } from "@/lib/api";

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);
  const { id } = await params;

  await prisma.mediaAsset.update({ where: { id }, data: { deletedAt: new Date() } });
  return apiSuccess({ deleted: true });
}
