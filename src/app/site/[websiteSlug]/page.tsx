import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import SectionRenderer from "@/components/renderer/SectionRenderer";
import type { Metadata } from "next";
import LeonsCustomHomepage from "@/components/renderer/LeonsCustomHomepage";

interface Props {
  params: Promise<{ websiteSlug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { websiteSlug } = await params;
  const website = await prisma.website.findFirst({
    where: { slug: websiteSlug, status: "active", deletedAt: null },
    include: { seoSettings: { where: { pageId: null }, take: 1 } },
  });
  if (!website) return { title: "Not Found" };
  const seo = website.seoSettings[0];
  return {
    title: seo?.metaTitle ?? website.name,
    description: seo?.metaDesc ?? undefined,
  };
}

export default async function SiteHomePage({ params }: Props) {
  const { websiteSlug } = await params;

  const website = await prisma.website.findFirst({
    where: { slug: websiteSlug, status: "active", deletedAt: null },
  });

  if (!website) notFound();

  if (websiteSlug === "leons-integration") {
    // Track page view
    prisma.analyticsEvent.create({
      data: { websiteId: website.id, event: "page_view", page: "/" },
    }).catch(() => {});

    return <LeonsCustomHomepage />;
  }

  const page = await prisma.page.findFirst({
    where: {
      websiteId: website.id,
      slug: "home",
      status: "published",
      deletedAt: null,
    },
    include: {
      sections: { where: { visible: true }, orderBy: { order: "asc" } },
      seoSettings: true,
    },
  });

  if (!page) {
    return (
      <div className="container py-5 text-center">
        <h1 className="display-4 fw-bold">{website.name}</h1>
        <p className="text-muted">This website is under construction.</p>
      </div>
    );
  }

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
    data: { websiteId: website.id, event: "page_view", page: "/" },
  }).catch(() => {});

  return (
    <>
      {enrichedSections.map((section) => (
        <SectionRenderer
          key={section.id}
          section={section as any}
          websiteId={website.id}
        />
      ))}
    </>
  );
}
