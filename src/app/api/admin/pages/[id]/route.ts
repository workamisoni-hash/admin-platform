import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError, getRequestIp } from "@/lib/api";
import { createAuditLog } from "@/lib/audit";
import { z } from "zod";

const schema = z.object({
  title: z.string().min(1).optional(),
  slug: z.string().optional(),
  type: z.string().optional(),
  status: z.enum(["draft", "published", "inactive"]).optional(),
  parentId: z.string().nullable().optional(),
  metadata: z.string().optional().nullable(),
  sections: z.array(z.object({
    id: z.string().optional(),
    type: z.string(),
    title: z.string().optional(),
    content: z.any(),
    order: z.number().optional(),
    visible: z.boolean().optional(),
  })).optional(),
});

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);
  const { id } = await params;

  const page = await prisma.page.findFirst({
    where: { id, deletedAt: null },
    include: {
      sections: { orderBy: { order: "asc" } },
      versions: { orderBy: { version: "desc" }, take: 10 },
      seoSettings: true,
      website: { select: { name: true } },
    },
  });
  if (!page) return apiError("Not found", 404);
  return apiSuccess(page);
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);
  const { id } = await params;

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError("Validation failed", 400, parsed.error.flatten());

  const old = await prisma.page.findFirst({ where: { id, deletedAt: null }, include: { sections: true } });
  if (!old) return apiError("Not found", 404);

  const { sections, ...rest } = parsed.data;

  const page = await prisma.$transaction(async (tx) => {
    const p = await tx.page.update({
      where: { id },
      data: {
        ...rest,
        updatedBy: session.user.id,
        publishedAt: rest.status === "published" ? new Date() : undefined,
      },
    });

    if (sections) {
      await tx.pageSection.deleteMany({ where: { pageId: id } });
      if (sections.length > 0) {
        await tx.pageSection.createMany({
          data: sections.map((s, i) => ({
            pageId: id,
            type: s.type,
            title: s.title,
            settings: JSON.stringify(s.content || {}),
            order: s.order ?? i,
            visible: s.visible ?? true,
            createdBy: session.user.id,
          })),
        });
      }
      // Save version
      const versionCount = await tx.pageVersion.count({ where: { pageId: id } });
      await tx.pageVersion.create({
        data: { pageId: id, version: versionCount + 1, content: { sections } as any, createdBy: session.user.id },
      });
    }
    return p;
  });

  await createAuditLog({
    tenantId: (session.user as any).tenantId, userId: session.user.id,
    action: "updated", module: "pages", entityId: id, entityType: "Page",
    oldValue: old, newValue: page, ip: getRequestIp(req),
  });

  return apiSuccess(page);
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);
  const { id } = await params;

  await prisma.page.update({ where: { id }, data: { deletedAt: new Date() } });
  return apiSuccess({ deleted: true });
}
