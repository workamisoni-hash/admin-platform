import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError } from "@/lib/api";
import { z } from "zod";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);
  const { id } = await params;

  const section = await prisma.pageSection.findUnique({ where: { id } });
  if (!section) return apiError("Not found", 404);
  return apiSuccess(section);
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);
  const { id } = await params;

  const body = await req.json();
  const schema = z.object({
    title: z.string().optional(),
    type: z.string().optional(),
    content: z.any().optional(),
    order: z.number().optional(),
    visible: z.boolean().optional(),
  });

  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError("Validation failed", 400);

  const existing = await prisma.pageSection.findUnique({ where: { id } });
  if (!existing) return apiError("Not found", 404);

  // Deep merge settings
  const existingSettings = existing.settings ? JSON.parse(existing.settings) : {};
  const mergedSettings = parsed.data.content
    ? { ...existingSettings, ...parsed.data.content }
    : existingSettings;

  const section = await prisma.pageSection.update({
    where: { id },
    data: {
      title: parsed.data.title,
      type: parsed.data.type,
      settings: JSON.stringify(mergedSettings),
      order: parsed.data.order,
      visible: parsed.data.visible,
      updatedBy: session.user.id,
    },
  });

  // Save version snapshot on content change
  if (parsed.data.content) {
    const page = await prisma.page.findUnique({ where: { id: section.pageId } });
    if (page) {
      const versionCount = await prisma.pageVersion.count({ where: { pageId: page.id } });
      await prisma.pageVersion.create({
        data: {
          pageId: page.id,
          version: versionCount + 1,
          content: JSON.stringify({ sectionId: id, settings: mergedSettings }),
          createdBy: session.user.id,
        },
      });
    }
  }

  return apiSuccess(section);
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);
  const { id } = await params;

  await prisma.pageSection.delete({ where: { id } });
  return apiSuccess({ deleted: true });
}
