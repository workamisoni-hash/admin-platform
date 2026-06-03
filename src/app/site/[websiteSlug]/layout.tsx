import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import SiteShell from "@/components/renderer/SiteShell";

interface Props {
  params: Promise<{ websiteSlug: string }>;
  children: React.ReactNode;
}

export async function generateMetadata({ params }: { params: Promise<{ websiteSlug: string }> }): Promise<Metadata> {
  const { websiteSlug } = await params;
  const website = await prisma.website.findFirst({
    where: { slug: websiteSlug, status: "active", deletedAt: null },
    include: { branding: true, seoSettings: { where: { pageId: null }, take: 1 } },
  });

  if (!website) return { title: "Not Found" };

  const seo = website.seoSettings[0];
  return {
    title: seo?.metaTitle ?? website.name,
    description: seo?.metaDesc ?? undefined,
    openGraph: seo?.ogImage ? { images: [seo.ogImage] } : undefined,
    icons: website.branding?.faviconUrl ? { icon: website.branding.faviconUrl } : undefined,
    robots: seo?.robots ?? "index, follow",
  };
}

export default async function SiteLayout({ params, children }: Props) {
  const { websiteSlug } = await params;

  const website = await prisma.website.findFirst({
    where: { slug: websiteSlug, status: "active", deletedAt: null },
    include: {
      branding: true,
      modules: true,
      menus: {
        where: { status: "active", deletedAt: null },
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
      },
    },
  });

  if (!website) notFound();

  return (
    <SiteShell
      website={{
        id: website.id,
        name: website.name,
        slug: website.slug,
        theme: website.theme,
      }}
      branding={website.branding as any}
      menus={website.menus as any}
    >
      {children}
    </SiteShell>
  );
}
