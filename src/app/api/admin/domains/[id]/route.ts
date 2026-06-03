import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError } from "@/lib/api";
import { z } from "zod";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);
  const { id } = await params;

  const domain = await prisma.domain.findFirst({
    where: { id, deletedAt: null },
    include: { website: { select: { name: true } }, verifications: { orderBy: { createdAt: "desc" } } },
  });
  if (!domain) return apiError("Not found", 404);
  return apiSuccess(domain);
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);
  const { id } = await params;

  const body = await req.json();
  const schema = z.object({
    status: z.string().optional(),
    sslStatus: z.string().optional(),
    isPrimary: z.boolean().optional(),
    action: z.enum(["verify"]).optional(),
  });

  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError("Validation failed", 400);

  if (parsed.data.action === "verify") {
    // Simulate DNS check — in production, use dns.resolve()
    const domain = await prisma.domain.findUnique({ where: { id } });
    if (!domain) return apiError("Not found", 404);

    const newStatus = "connected"; // Replace with real DNS lookup
    await prisma.domain.update({ where: { id }, data: { status: newStatus, updatedBy: session?.user?.id } });
    await prisma.domainVerification.create({
      data: { domainId: id, type: "dns", status: newStatus, checkedAt: new Date() },
    });
    return apiSuccess({ status: newStatus });
  }

  const domain = await prisma.domain.update({
    where: { id },
    data: { ...parsed.data, updatedBy: session?.user?.id },
  });
  return apiSuccess(domain);
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);
  const { id } = await params;
  await prisma.domain.update({ where: { id }, data: { deletedAt: new Date() } });
  return apiSuccess({ deleted: true });
}
