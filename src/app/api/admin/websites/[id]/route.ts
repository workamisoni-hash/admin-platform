import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError, getRequestIp } from "@/lib/api";
import { createAuditLog } from "@/lib/audit";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(1).optional(),
  businessType: z.string().optional(),
  logo: z.string().optional(),
  favicon: z.string().optional(),
  theme: z.string().optional(),
  status: z.enum(["active", "inactive"]).optional(),
  modules: z.array(z.object({ module: z.string(), enabled: z.boolean() })).optional(),
});

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);
  const { id } = await params;

  const website = await prisma.website.findFirst({
    where: { id, deletedAt: null },
    include: { modules: true, domains: true },
  });
  if (!website) return apiError("Not found", 404);
  return apiSuccess(website);
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);
  const { id } = await params;

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError("Validation failed", 400, parsed.error.flatten());

  const old = await prisma.website.findFirst({ where: { id, deletedAt: null } });
  if (!old) return apiError("Not found", 404);

  const { modules, ...rest } = parsed.data;

  const website = await prisma.$transaction(async (tx) => {
    const w = await tx.website.update({
      where: { id },
      data: { ...rest, updatedBy: session.user.id },
    });
    if (modules) {
      for (const m of modules) {
        await tx.websiteModule.upsert({
          where: { websiteId_module: { websiteId: id, module: m.module } },
          update: { enabled: m.enabled },
          create: { websiteId: id, module: m.module, enabled: m.enabled },
        });
      }
    }
    return w;
  });

  await createAuditLog({
    tenantId: (session.user as any).tenantId,
    userId: session.user.id,
    action: "updated", module: "websites", entityId: id, entityType: "Website",
    oldValue: old, newValue: website, ip: getRequestIp(req),
  });

  return apiSuccess(website);
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);
  const { id } = await params;

  await prisma.website.update({ where: { id }, data: { deletedAt: new Date() } });

  await createAuditLog({
    tenantId: (session.user as any).tenantId,
    userId: session.user.id,
    action: "deleted", module: "websites", entityId: id, entityType: "Website",
    ip: getRequestIp(req),
  });

  return apiSuccess({ deleted: true });
}
