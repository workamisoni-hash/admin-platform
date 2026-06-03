import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError } from "@/lib/api";
import { z } from "zod";

const schema = z.object({
  websiteId: z.string().optional(),
  pageId: z.string().optional(),
  metaTitle: z.string().optional(),
  metaDesc: z.string().optional(),
  ogImage: z.string().optional(),
  canonical: z.string().optional(),
  robots: z.string().optional(),
  schema: z.any().optional(),
  sitemapEnabled: z.boolean().optional(),
});

export async function GET(req: Request) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const url = new URL(req.url);
  const websiteId = url.searchParams.get("websiteId");
  const pageId = url.searchParams.get("pageId");

  const where: any = {};
  if (websiteId) where.websiteId = websiteId;
  if (pageId) where.pageId = pageId;

  const settings = await prisma.seoSetting.findFirst({ where });
  return apiSuccess(settings);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError("Validation failed", 400, parsed.error.flatten());

  const where: any = {};
  if (parsed.data.websiteId) where.websiteId = parsed.data.websiteId;
  if (parsed.data.pageId) where.pageId = parsed.data.pageId;

  const existing = await prisma.seoSetting.findFirst({ where });

  const seo = existing
    ? await prisma.seoSetting.update({ where: { id: existing.id }, data: { ...parsed.data, updatedBy: session.user.id } })
    : await prisma.seoSetting.create({ data: { ...parsed.data, tenantId: (session.user as any).tenantId, createdBy: session.user.id } });

  return apiSuccess(seo);
}
