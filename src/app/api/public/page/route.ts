import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError } from "@/lib/api";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const websiteId = url.searchParams.get("websiteId");
  const slug = url.searchParams.get("slug") ?? "home";

  if (!websiteId) return apiError("websiteId required", 400);

  const page = await prisma.page.findFirst({
    where: { websiteId, slug, status: "published", deletedAt: null },
    include: {
      sections: {
        where: { visible: true },
        orderBy: { order: "asc" },
      },
      seoSettings: true,
      parent: { select: { title: true, slug: true } },
      children: {
        where: { status: "published", deletedAt: null },
        select: { id: true, title: true, slug: true, type: true },
      },
    },
  });

  if (!page) return apiError("Page not found", 404);

  // Enrich sections that have formId with form data
  const enrichedSections = await Promise.all(
    page.sections.map(async (section) => {
      const settings = section.settings ? JSON.parse(section.settings) : {};
      if (settings?.formId) {
        const form = await prisma.form.findFirst({
          where: { id: settings.formId, status: "active" },
          include: { fields: { orderBy: { order: "asc" } } },
        });
        return { ...section, settings: JSON.stringify({ ...settings, form }) };
      }
      return section;
    })
  );

  // Track page view
  await prisma.analyticsEvent.create({
    data: {
      websiteId,
      event: "page_view",
      page: `/${slug}`,
    },
  }).catch(() => {}); // non-blocking

  return apiSuccess({ ...page, sections: enrichedSections });
}
