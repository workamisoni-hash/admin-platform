import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import SectionRenderer from "@/components/renderer/SectionRenderer";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ domain: string; slug?: string[] }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { domain, slug } = await params;
  const pathSlug = slug?.join("/") || "home";

  // Check custom domains mapping
  const domainRecord = await prisma.domain.findFirst({
    where: { domain: domain, status: "active", deletedAt: null },
    include: { website: true },
  });

  if (!domainRecord) return { title: "Not Found" };

  const page = await prisma.page.findFirst({
    where: { websiteId: domainRecord.websiteId, slug: pathSlug, status: "published", deletedAt: null },
    include: { seoSettings: true },
  });

  const seo = page?.seoSettings?.[0];
  return {
    title: seo?.metaTitle ?? page?.title ?? "Page Not Found",
    description: seo?.metaDesc ?? undefined,
    openGraph: seo?.ogImage ? { images: [seo.ogImage] } : undefined,
    robots: seo?.robots ?? "index, follow",
  };
}

export default async function CustomDomainPage({ params }: Props) {
  const { domain, slug } = await params;
  const pathSlug = slug?.join("/") || "home";

  const domainRecord = await prisma.domain.findFirst({
    where: { domain: domain, status: "active", deletedAt: null },
    include: { website: true },
  });

  if (!domainRecord) notFound();

  // Check redirect rules first
  const redirect = await prisma.redirectRule.findFirst({
    where: { websiteId: domainRecord.websiteId, from: `/${pathSlug}`, enabled: true },
  });
  if (redirect) {
    const { redirect: nextRedirect } = await import("next/navigation");
    nextRedirect(redirect.to);
  }

  const page = await prisma.page.findFirst({
    where: {
      websiteId: domainRecord.websiteId,
      slug: pathSlug,
      status: "published",
      deletedAt: null,
    },
    include: {
      sections: { where: { visible: true }, orderBy: { order: "asc" } },
      seoSettings: true,
      parent: { select: { title: true, slug: true } },
      children: {
        where: { status: "published", deletedAt: null },
        select: { id: true, title: true, slug: true, type: true },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!page) notFound();

  // Enrich sections with form data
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
  prisma.analyticsEvent.create({
    data: { websiteId: domainRecord.websiteId, event: "page_view", page: `/${pathSlug}` },
  }).catch(() => {});

  return (
    <>
      {enrichedSections.length === 0 ? (
        <div className="container py-5">
          <h1 className="fw-bold">{page.title}</h1>
          {page.children.length > 0 && (
            <div className="row g-3 mt-3">
              {page.children.map((child) => (
                <div key={child.id} className="col-12 col-md-4">
                  <a href={`/${child.slug}`} className="card text-decoration-none h-100 border-0 shadow-sm p-4">
                    <h5 className="fw-bold">{child.title}</h5>
                    <span className="badge bg-secondary-lt text-secondary mt-1">{child.type}</span>
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        enrichedSections.map((section) => (
          <SectionRenderer
            key={section.id}
            section={section as any}
            websiteId={domainRecord.websiteId}
          />
        ))
      )}
    </>
  );
}
