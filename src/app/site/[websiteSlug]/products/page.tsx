import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import LeonsCustomSubpage from "@/components/renderer/LeonsCustomSubpage";

interface Props {
  params: Promise<{ websiteSlug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { websiteSlug } = await params;
  const website = await prisma.website.findFirst({
    where: { slug: websiteSlug, status: "active", deletedAt: null },
  });
  return {
    title: `Products & Solutions — ${website?.name ?? ""}`,
    description: `Explore our cutting-edge products, technologies, and corporate solutions at ${website?.name}.`,
  };
}

export default async function ProductsListPage({ params }: Props) {
  const { websiteSlug } = await params;

  const website = await prisma.website.findFirst({
    where: { slug: websiteSlug, status: "active", deletedAt: null },
    include: { branding: true },
  });

  if (!website) notFound();

  if (websiteSlug === "leons-integration") {
    return <LeonsCustomSubpage slug="products" />;
  }

  const products = await prisma.product.findMany({
    where: { websiteId: website.id, status: "active", deletedAt: null },
    orderBy: { createdAt: "desc" },
  });

  // Defensive image parser
  const getProductImages = (imagesField: any): string[] => {
    if (!imagesField) return [];
    if (typeof imagesField === "string") {
      try {
        const parsed = JSON.parse(imagesField);
        if (Array.isArray(parsed)) return parsed;
        if (typeof parsed === "string") return [parsed];
      } catch {
        return imagesField.split(",").map((img: string) => img.trim());
      }
    }
    return Array.isArray(imagesField) ? imagesField : [];
  };

  const primary = website.branding?.primaryColor ?? "#1a1a2e";
  const accent = website.branding?.accentColor ?? "#e94560";

  return (
    <div className="py-5 bg-light-lt">
      {/* Hero section */}
      <div className="container py-4 text-center mb-5 anim-fadeIn">
        <span className="section-label" style={{ color: accent }}>OUR PORTFOLIO</span>
        <h1 className="display-4 fw-bold mb-3" style={{ color: primary, fontFamily: "var(--sf)" }}>
          Products & Industrial Solutions
        </h1>
        <p className="text-muted lead mx-auto" style={{ maxWidth: 680 }}>
          Discover our high-end, premium-grade corporate products designed for efficiency, sustainability, and technological excellence.
        </p>
      </div>

      <div className="container">
        {products.length === 0 ? (
          <div className="text-center py-5 text-muted shadow-sm rounded bg-white p-5">
            <div style={{ fontSize: 64 }}>🛍️</div>
            <h4 className="fw-bold mt-3">Products Under Integration</h4>
            <p className="mb-0">We are currently updating our digital catalog. Please check back shortly or get in touch for details.</p>
            <Link href={`/site/${websiteSlug}/contact`} className="btn btn-primary mt-4">
              Contact Solutions Team
            </Link>
          </div>
        ) : (
          <div className="row g-4 row-cols-1 row-cols-md-2 row-cols-lg-3">
            {products.map((item, index) => {
              const imgs = getProductImages(item.images);
              const coverImage = imgs.length > 0 ? imgs[0] : "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&auto=format&fit=crop&q=60";
              const meta = item.metadata ? JSON.parse(item.metadata as string) : {};
              const badge = meta.badge ?? (index === 0 ? "New Launch" : index === 1 ? "Premium Choice" : null);

              return (
                <div key={item.id} className="col">
                  <div className="premium-card h-100 d-flex flex-column bg-white">
                    <div className="position-relative img-zoom-container" style={{ height: 240, borderRadius: "16px 16px 0 0" }}>
                      <img
                        src={coverImage}
                        alt={item.name}
                        className="w-100 h-100"
                        style={{ objectFit: "cover" }}
                      />
                      {badge && (
                        <span
                          className="position-absolute badge rounded-pill px-3 py-2 shadow-sm"
                          style={{
                            top: 16,
                            left: 16,
                            background: accent,
                            color: "#fff",
                            fontWeight: 700,
                            fontSize: 11,
                            letterSpacing: 0.5,
                            zIndex: 10,
                          }}
                        >
                          {badge}
                        </span>
                      )}
                    </div>

                    <div className="card-body p-4 d-flex flex-column flex-grow-1">
                      <h4 className="fw-bold mb-2 text-dark" style={{ fontFamily: "var(--sf)", lineHeight: 1.4 }}>
                        {item.name}
                      </h4>
                      {item.price && (
                        <p className="fw-bold mb-3 fs-5" style={{ color: primary }}>
                          {Number(item.price) > 0 ? `$${Number(item.price).toLocaleString()}` : "Inquire for Quote"}
                        </p>
                      )}
                      {item.description && (
                        <p className="text-muted small mb-4 flex-grow-1" style={{ lineHeight: 1.6, lineBreak: "anywhere" }}>
                          {item.description.length > 140 ? `${item.description.slice(0, 140)}...` : item.description}
                        </p>
                      )}
                      <div className="mt-auto">
                        <Link
                          href={`/site/${websiteSlug}/products/${item.slug}`}
                          className="site-btn-outline w-100 text-center"
                          style={{ padding: "8px 20px", fontSize: 13 }}
                        >
                          Explore Details →
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
