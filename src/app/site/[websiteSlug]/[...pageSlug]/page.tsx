import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import SectionRenderer from "@/components/renderer/SectionRenderer";
import type { Metadata } from "next";
import LeonsCustomSubpage from "@/components/renderer/LeonsCustomSubpage";

interface Props {
  params: Promise<{ websiteSlug: string; pageSlug: string[] }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { websiteSlug, pageSlug } = await params;
  const slug = pageSlug.join("/");

  const website = await prisma.website.findFirst({
    where: { slug: websiteSlug, status: "active", deletedAt: null },
  });
  if (!website) return { title: "Not Found" };

  const customSlugs = [
    "about",
    "services",
    "pcb-design",
    "electronic-manufacturing",
    "design-engineering",
    "rapid-prototyping",
    "new-product-introduction",
    "value-engineering",
    "supply-chain-management",
    "industrial-automation",
    "product-design",
    "contact",
    "customization",
    "refund-policy",
    "shipping-policy"
  ];

  const isCustom = customSlugs.includes(slug) || slug.startsWith("products/") || slug.startsWith("industries/");

  if (websiteSlug === "leons-integration" && isCustom) {
    const titleMap: Record<string, string> = {
      "about": "About Us",
      "services": "Services & Capabilities",
      "pcb-design": "PCB Design & Layout Services",
      "electronic-manufacturing": "Electronic Manufacturing",
      "design-engineering": "Design & Engineering",
      "rapid-prototyping": "Rapid Prototyping",
      "new-product-introduction": "New Product Introduction",
      "value-engineering": "Value Engineering",
      "supply-chain-management": "Supply Chain Management",
      "industrial-automation": "Industrial Automation",
      "product-design": "Product Design",
      "contact": "Contact Us",
      "customization": "Need Customization",
      "refund-policy": "Refund Policy",
      "shipping-policy": "Shipping Policy"
    };
    
    let title = titleMap[slug];
    if (!title) {
      const lastPart = slug.split("/").pop() ?? "";
      title = lastPart
        .split("-")
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
    }
    return {
      title: title ?? "Services",
      description: "Leon's Integrations custom subpage services.",
    };
  }

  const page = await prisma.page.findFirst({
    where: { websiteId: website.id, slug, status: "published", deletedAt: null },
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

export default async function SitePage({ params }: Props) {
  const { websiteSlug, pageSlug } = await params;
  const slug = pageSlug.join("/");

  const website = await prisma.website.findFirst({
    where: { slug: websiteSlug, status: "active", deletedAt: null },
  });

  if (!website) notFound();

  const customSlugs = [
    "about",
    "services",
    "pcb-design",
    "electronic-manufacturing",
    "design-engineering",
    "rapid-prototyping",
    "new-product-introduction",
    "value-engineering",
    "supply-chain-management",
    "industrial-automation",
    "product-design",
    "contact",
    "customization",
    "refund-policy",
    "shipping-policy"
  ];

  const isCustom = customSlugs.includes(slug) || slug.startsWith("products/") || slug.startsWith("industries/");

  if (websiteSlug === "leons-integration" && isCustom) {
    // Track page view
    prisma.analyticsEvent.create({
      data: { websiteId: website.id, event: "page_view", page: `/${slug}` },
    }).catch(() => {});

    return <LeonsCustomSubpage slug={slug} />;
  }

  // Check redirect rules first
  const redirect = await prisma.redirectRule.findFirst({
    where: { websiteId: website.id, from: `/${slug}`, enabled: true },
  });
  if (redirect) {
    const { redirect: nextRedirect } = await import("next/navigation");
    nextRedirect(redirect.to);
  }

  const page = await prisma.page.findFirst({
    where: {
      websiteId: website.id,
      slug,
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
    data: { websiteId: website.id, event: "page_view", page: `/${slug}` },
  }).catch(() => {});

  // Breadcrumbs builder
  const breadcrumbItems = [
    { label: "Home", href: `/site/${websiteSlug}` }
  ];

  if (page.parent) {
    breadcrumbItems.push({
      label: page.parent.title,
      href: `/site/${websiteSlug}/${page.parent.slug}`
    });
  }

  breadcrumbItems.push({
    label: page.title,
    href: ""
  });

  const isCrudex = websiteSlug === "crudex-controls";

  return (
    <>
      {/* Premium Breadcrumb Page Header */}
      <div className={isCrudex ? "inner-banner" : ""} style={isCrudex ? {
        position: "relative",
        marginBottom: "30px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center"
      } : {
        background: "linear-gradient(to right, #f8fafc, #f1f5f9)",
        borderBottom: "1px solid rgba(0,0,0,0.04)",
        padding: "20px 0",
        marginBottom: "30px"
      }}>
        {isCrudex ? (
          <section className="w3l-breadcrumb w-100">
            <div className="container">
              <h4 className="inner-text-title font-weight-bold mb-2 text-white" style={{ fontSize: "36px", fontWeight: "bold", textShadow: "0 2px 4px rgba(0,0,0,0.5)" }}>
                {page.title}
              </h4>
              <ul className="breadcrumbs-custom-path list-unstyled d-flex align-items-center justify-content-center gap-2 m-0 p-0" style={{ color: "white" }}>
                <li>
                  <a href={`/site/${websiteSlug}`} style={{ color: "white", fontWeight: "bold", textDecoration: "none" }}>Home</a>
                </li>
                <li className="active d-flex align-items-center gap-2" style={{ color: "white" }}>
                  <span className="fa fa-chevron-right" style={{ fontSize: "10px" }}></span> {page.title}
                </li>
              </ul>
            </div>
          </section>
        ) : (
          <div className="container">
            <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3">
              <div>
                <h1 className="h2 fw-extrabold text-dark mb-0" style={{ letterSpacing: "-0.5px", fontWeight: 800 }}>{page.title}</h1>
              </div>
              <nav aria-label="breadcrumb">
                <ol className="breadcrumb mb-0" style={{ fontSize: "13px", fontWeight: 600 }}>
                  {breadcrumbItems.map((item, i) => {
                    const isLast = i === breadcrumbItems.length - 1;
                    return (
                      <li key={i} className={`breadcrumb-item ${isLast ? 'active' : ''}`} style={{ color: isLast ? 'var(--sp, #ef5924)' : '#64748b' }}>
                        {isLast ? (
                          <span>{item.label}</span>
                        ) : (
                          <a href={item.href} className="text-decoration-none" style={{ color: '#64748b', transition: 'color 0.2s' }}>
                            {item.label}
                          </a>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </nav>
            </div>
          </div>
        )}
      </div>

      {enrichedSections.length === 0 ? (
        <div className="container py-5">
          <h1 className="fw-bold">{page.title}</h1>
          {page.children.length > 0 && (
            <div className="row g-3 mt-3">
              {page.children.map((child) => (
                <div key={child.id} className="col-12 col-md-4">
                  <a href={`/site/${websiteSlug}/${child.slug}`} className="card text-decoration-none h-100 border-0 shadow-sm p-4">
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
            websiteId={website.id}
          />
        ))
      )}
    </>
  );
}
