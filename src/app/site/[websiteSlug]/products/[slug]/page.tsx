import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import DynamicForm from "@/components/renderer/DynamicForm";
import LeonsCustomSubpage from "@/components/renderer/LeonsCustomSubpage";

interface Props {
  params: Promise<{ websiteSlug: string; slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { websiteSlug, slug } = await params;
  const website = await prisma.website.findFirst({
    where: { slug: websiteSlug, status: "active", deletedAt: null },
  });
  if (!website) return { title: "Not Found" };

  if (websiteSlug === "leons-integration") {
    const lastPart = slug;
    let title = lastPart
      .split("-")
      .map(word => {
        if (word === "bldc") return "BLDC";
        if (word === "mppt") return "MPPT";
        if (word === "iot") return "IoT";
        if (word === "iiot") return "IIoT";
        if (word === "gsm") return "GSM";
        if (word === "gps") return "GPS";
        if (word === "wifi") return "Wi-Fi";
        if (word === "rms") return "RMS";
        if (word === "pcb") return "PCB";
        if (word === "ev") return "EV";
        if (word.startsWith("1t") || word.startsWith("1n") || word.startsWith("1r") || word === "esp8266" || word === "esp32" || word === "sim800c" || word === "sim868" || word === "gsm206c" || word === "l208c") {
          return word.toUpperCase();
        }
        return word.charAt(0).toUpperCase() + word.slice(1);
      })
      .join(" ");

    if (title === "Single Phase Meter") title = "Single Phase Energy Meter (1-Ø)";
    if (title === "Three Phase Meter") title = "Three Phase Energy Meter (3-Ø)";
    if (title === "Panel Printer") title = "2\" Panel Mount Thermal Printer";
    if (title === "Bluetooth Printer") title = "2\" Bluetooth Thermal Printer";
    if (title === "Lync L208c") title = "Lync L208C Module";
    if (title === "Gsm Gsm206c") title = "GSM-206C Module";
    if (title === "Gsm Sim868") title = "SIM868 Module";
    if (title === "Gsm Sim800c") title = "SIM800C Module";

    return {
      title: `${title} — ${website.name}`,
      description: `Inquire about Leon's Integrations custom product: ${title}.`,
    };
  }

  const product = await prisma.product.findFirst({
    where: { websiteId: website.id, slug, status: "active", deletedAt: null },
  });

  return {
    title: product ? `${product.name} — ${website.name}` : "Product Not Found",
    description: product?.description?.slice(0, 160) ?? undefined,
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { websiteSlug, slug } = await params;

  const website = await prisma.website.findFirst({
    where: { slug: websiteSlug, status: "active", deletedAt: null },
    include: { branding: true },
  });

  if (!website) notFound();

  if (websiteSlug === "leons-integration") {
    return <LeonsCustomSubpage slug={`products/${slug}`} />;
  }

  const product = await prisma.product.findFirst({
    where: { websiteId: website.id, slug, status: "active", deletedAt: null },
  });

  if (!product) notFound();

  // Find the product inquiry form in the database
  const inquiryForm = await prisma.form.findFirst({
    where: { websiteId: website.id, slug: "product-inquiry", status: "active", deletedAt: null },
    include: { fields: { orderBy: { order: "asc" } } },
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

  const imgs = getProductImages(product.images);
  const coverImage = imgs.length > 0 ? imgs[0] : "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&auto=format&fit=crop&q=60";

  const primary = website.branding?.primaryColor ?? "#1a1a2e";
  const accent = website.branding?.accentColor ?? "#e94560";

  // Prefill mapping
  const prefilledValues = {
    product: product.name,
    product_name: product.name,
    subject: `Inquiry for ${product.name}`,
    message: `Hi, I am interested in learning more about the ${product.name}. Please send details and pricing.`,
  };

  return (
    <div className="py-5 bg-white">
      <div className="container">
        {/* Back Link */}
        <Link
          href={`/site/${websiteSlug}/products`}
          className="text-muted text-decoration-none small mb-4 d-inline-block fw-semibold"
        >
          ← Back to All Products
        </Link>

        <div className="row g-5">
          {/* Left Column: Image & Details */}
          <div className="col-12 col-lg-7">
            <div className="position-relative mb-4 bg-light rounded shadow-sm overflow-hidden" style={{ maxHeight: 500 }}>
              <img
                src={coverImage}
                alt={product.name}
                className="img-fluid w-100 rounded"
                style={{ objectFit: "cover", width: "100%", maxHeight: 500 }}
              />
            </div>

            {/* Additional Images (if any) */}
            {imgs.length > 1 && (
              <div className="d-flex gap-2 overflow-x-auto pb-3 mb-4">
                {imgs.map((img, i) => (
                  <img
                    key={i}
                    src={img}
                    alt={`${product.name} gallery ${i}`}
                    style={{ width: 100, height: 75, objectFit: "cover", borderRadius: 6, cursor: "pointer", border: i === 0 ? `2px solid ${primary}` : "none" }}
                  />
                ))}
              </div>
            )}

            <h1 className="fw-bold mb-2" style={{ color: primary, fontFamily: "var(--sf)" }}>
              {product.name}
            </h1>

            {product.price && (
              <p className="fw-bold fs-3 mb-4" style={{ color: accent }}>
                {Number(product.price) > 0 ? `$${Number(product.price).toLocaleString()}` : "Request Quote"}
              </p>
            )}

            {product.description && (
              <div className="mb-4 py-3 border-top border-bottom">
                <h4 className="fw-bold mb-3" style={{ color: primary }}>Product Description</h4>
                <div style={{ lineHeight: 1.8, color: "#4b5563" }} dangerouslySetInnerHTML={{ __html: product.description }} />
              </div>
            )}

            {/* Additional Specifications / Metadata */}
            {product.metadata && (
              <div className="mb-4">
                <h4 className="fw-bold mb-3" style={{ color: primary }}>Technical Specifications</h4>
                <div className="table-responsive">
                  <table className="table table-striped table-bordered rounded overflow-hidden">
                    <tbody>
                      {Object.entries(JSON.parse(product.metadata as string)).map(([key, val]) => {
                        if (key === "badge") return null;
                        return (
                          <tr key={key}>
                            <td className="fw-bold text-muted text-uppercase small" style={{ width: "35%" }}>
                              {key.replace(/_/g, " ")}
                            </td>
                            <td>{String(val)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Inquiry Form Card */}
          <div className="col-12 col-lg-5">
            <div
              className="card border-0 shadow-sm p-4 sticky-top"
              style={{
                top: 96,
                borderRadius: 16,
                background: "rgba(255, 255, 255, 0.98)",
                border: "1px solid rgba(0,0,0,0.06)",
                boxShadow: "0 10px 30px rgba(0,0,0,0.05)",
              }}
            >
              <div className="mb-4">
                <span className="section-label" style={{ color: accent }}>QUICK INQUIRY</span>
                <h3 className="fw-bold text-dark mt-1" style={{ fontFamily: "var(--sf)" }}>
                  Inquire About Product
                </h3>
                <p className="text-muted small">
                  Fill in your details below to request a detailed brochure, technical specifications, or a custom price quote for the <strong>{product.name}</strong>.
                </p>
              </div>

              {inquiryForm ? (
                <DynamicForm
                  form={inquiryForm as any}
                  websiteId={website.id}
                  prefilledValues={prefilledValues}
                />
              ) : (
                <div className="alert alert-warning p-3 rounded">
                  <h6 className="fw-bold mb-1">Inquiry System Notice</h6>
                  <p className="small mb-0">
                    The dynamic inquiry form is being updated in the admin panel. Please use our standard <Link href={`/site/${websiteSlug}/contact`} className="fw-bold">Contact Page</Link> for details.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
