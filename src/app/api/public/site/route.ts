import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError } from "@/lib/api";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const domain = url.searchParams.get("domain");
  const slug = url.searchParams.get("slug");

  if (!domain && !slug) return apiError("domain or slug required", 400);

  let website: any = null;

  if (domain) {
    const domainRecord = await prisma.domain.findFirst({
      where: { domain, deletedAt: null, status: "connected" },
      include: { website: true },
    });
    website = domainRecord?.website;
  }

  if (!website && slug) {
    website = await prisma.website.findFirst({
      where: { slug, status: "active", deletedAt: null },
    });
  }

  if (!website) return apiError("Website not found", 404);

  const [branding, menus, modules, seo] = await Promise.all([
    prisma.websiteBranding.findUnique({ where: { websiteId: website.id } }),
    prisma.menu.findMany({
      where: { websiteId: website.id, status: "active", deletedAt: null },
      include: {
        items: {
          where: { parentId: null, enabled: true },
          orderBy: { order: "asc" },
          include: {
            children: {
              where: { enabled: true },
              orderBy: { order: "asc" },
              include: {
                children: { where: { enabled: true }, orderBy: { order: "asc" } },
              },
            },
          },
        },
      },
    }),
    prisma.websiteModule.findMany({ where: { websiteId: website.id } }),
    prisma.seoSetting.findFirst({ where: { websiteId: website.id, pageId: null } }),
  ]);

  return apiSuccess({
    website: {
      id: website.id,
      name: website.name,
      slug: website.slug,
      businessType: website.businessType,
      theme: website.theme,
      status: website.status,
    },
    branding,
    menus,
    modules: Object.fromEntries(modules.map((m) => [m.module, m.enabled])),
    seo,
  });
}
