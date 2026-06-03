import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError, getPagination, paginatedResponse } from "@/lib/api";
import { z } from "zod";

const itemSchema: z.ZodType<any> = z.lazy(() => z.object({
  id: z.string().optional(),
  label: z.string(),
  url: z.string().optional(),
  pageId: z.string().optional(),
  target: z.string().optional(),
  order: z.number().optional(),
  enabled: z.boolean().optional(),
  children: z.array(itemSchema).optional(),
}));

const schema = z.object({
  websiteId: z.string(),
  name: z.string().min(1),
  type: z.enum(["header", "footer", "mobile", "sidebar"]).optional(),
  items: z.array(itemSchema).optional(),
});

export async function GET(req: Request) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const url = new URL(req.url);
  const { page, limit, skip } = getPagination(url.searchParams);
  const websiteId = url.searchParams.get("websiteId");

  const where: any = { deletedAt: null };
  if (websiteId) where.websiteId = websiteId;

  const [data, total] = await Promise.all([
    prisma.menu.findMany({
      where, skip, take: limit, orderBy: { createdAt: "desc" },
      include: { items: { where: { parentId: null }, include: { children: true }, orderBy: { order: "asc" } }, website: { select: { name: true } } },
    }),
    prisma.menu.count({ where }),
  ]);

  return apiSuccess(paginatedResponse(data, total, page, limit));
}

async function saveItems(tx: any, menuId: string, items: any[], parentId: string | null = null) {
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const created = await tx.menuItem.create({
      data: {
        menuId, parentId,
        label: item.label, url: item.url, pageId: item.pageId,
        target: item.target ?? "_self", order: item.order ?? i,
        enabled: item.enabled ?? true,
      },
    });
    if (item.children?.length) {
      await saveItems(tx, menuId, item.children, created.id);
    }
  }
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError("Validation failed", 400, parsed.error.flatten());

  const { items, ...rest } = parsed.data;

  const menu = await prisma.$transaction(async (tx) => {
    const m = await tx.menu.create({
      data: { ...rest, tenantId: (session.user as any).tenantId, createdBy: session.user.id },
    });
    if (items?.length) await saveItems(tx, m.id, items);
    return m;
  });

  return apiSuccess(menu, 201);
}
