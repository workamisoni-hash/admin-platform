import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ websiteSlug: string; slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { websiteSlug, slug } = await params;
  const website = await prisma.website.findFirst({ where: { slug: websiteSlug, status: "active", deletedAt: null } });
  if (!website) return { title: "Not Found" };
  
  let blog = await prisma.blog.findFirst({ where: { websiteId: website.id, slug, status: "published", deletedAt: null } });
  
  const MOCK_TITLES: Record<string, { title: string, excerpt: string }> = {
    "future-of-industrial-automation-iot-iiot": {
      title: "The Future of Industrial Automation: IoT & IIoT Integration",
      excerpt: "Explore how integrating smart IoT sensors and microcontrollers with legacy PLC systems is driving efficiency and visibility across modern factory floors."
    },
    "critical-design-principles-multilayer-pcb": {
      title: "Critical Design Principles for Multi-Layer High-Frequency PCBs",
      excerpt: "From trace routing impedance control to proper power/ground stackup planning, learn the essential rules our engineers use to ensure high signal integrity."
    },
    "transitioning-prototype-to-npi-checklist": {
      title: "Transitioning from Prototype to NPI: A Sourcing Checklist",
      excerpt: "A complete checklist for smooth New Product Introduction, covering component stencil tolerances, BOM scrubbing for obsolescence, and testing fixture designs."
    }
  };

  if (!blog && websiteSlug === "leons-integration" && MOCK_TITLES[slug]) {
    const mock = MOCK_TITLES[slug];
    return {
      title: mock.title,
      description: mock.excerpt,
    };
  }

  if (!blog) return { title: "Not Found" };
  const meta = blog.metadata ? JSON.parse(blog.metadata as string) : {};
  return {
    title: meta.metaTitle ?? blog.title,
    description: meta.metaDesc ?? blog.excerpt ?? undefined,
    openGraph: blog.coverImage ? { images: [blog.coverImage] } : undefined,
  };
}

export default async function BlogDetailPage({ params }: Props) {
  const { websiteSlug, slug } = await params;

  const website = await prisma.website.findFirst({ where: { slug: websiteSlug, status: "active", deletedAt: null } });
  if (!website) notFound();

  let blog = await prisma.blog.findFirst({
    where: { websiteId: website.id, slug, status: "published", deletedAt: null },
  });

  const MOCK_BLOGS = [
    {
      id: "mock-1",
      title: "The Future of Industrial Automation: IoT & IIoT Integration",
      slug: "future-of-industrial-automation-iot-iiot",
      excerpt: "Explore how integrating smart IoT sensors and microcontrollers with legacy PLC systems is driving efficiency and visibility across modern factory floors.",
      coverImage: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&auto=format&fit=crop&q=80",
      publishedAt: new Date("2026-06-01T00:00:00.000Z"),
      content: `
        <p>Industrial manufacturing is undergoing a profound digital transformation. Traditionally, factory floors operated on closed, localized programmable logic controllers (PLCs) and SCADA loops. Today, the convergence of the Internet of Things (IoT) and Industrial IoT (IIoT) is bridging the gap between operations technology (OT) and information technology (IT).</p>
        
        <h4>Bridging the Legacy Gap</h4>
        <p>One of the primary challenges in modernizing factories is the presence of legacy equipment. Fully replacing multi-million dollar machinery is rarely feasible. Instead, our team at Leon's Integrations specializes in installing secondary sensor networks—measuring vibration, temperature, current load, and humidity—directly alongside legacy PLC architectures.</p>
        
        <h4>Real-time Telemetry & Predictive Maintenance</h4>
        <p>By routing sensor data through microcontrollers equipped with cellular (GSM) or Wi-Fi connectivity to cloud analytics frameworks, companies can achieve real-time telemetry pipelines. The benefits are clear:</p>
        <ul>
          <li><strong>Predictive Maintenance:</strong> Catching bearing wear via acoustic or vibration signatures before a catastrophic breakdown occurs.</li>
          <li><strong>OEE Calculations:</strong> Automatically tracking machine uptime, idle cycles, and cycle times.</li>
          <li><strong>Remote Fault Troubleshooting:</strong> Engineers can diagnose telemetry errors remotely, reducing service dispatch costs.</li>
        </ul>
        
        <p>Leon's Integrations is proud to be at the forefront of this shift, designing UL-compliant control boards and edge modules tailored for high-temperature, high-noise industrial settings.</p>
      `
    },
    {
      id: "mock-2",
      title: "Critical Design Principles for Multi-Layer High-Frequency PCBs",
      slug: "critical-design-principles-multilayer-pcb",
      excerpt: "From trace routing impedance control to proper power/ground stackup planning, learn the essential rules our engineers use to ensure high signal integrity.",
      coverImage: "https://images.unsplash.com/photo-1555664424-778a1e5e1b48?w=600&auto=format&fit=crop&q=80",
      publishedAt: new Date("2026-05-15T00:00:00.000Z"),
      content: `
        <p>As microcontrollers run at higher frequencies and communication layers like Wi-Fi (2.4GHz/5GHz) and BLE become standard, PCB design rules become more critical. Layout errors that used to be forgivable at lower clock speeds can now completely prevent RF signals from compiling or lead to massive electromagnetic interference (EMI).</p>
        
        <h4>1. Stackup is Everything</h4>
        <p>A successful design starts with a symmetrical layer stackup. For a 4-layer board, the standard spacing must provide adequate ground plane coupling to high-speed signal traces on the top layer. We recommend standard stackups with internal ground and power planes acting as shield blocks.</p>
        
        <h4>2. Differential Pairs & Impedance Matching</h4>
        <p>USB data lines, ethernet signals, and RF paths require strict differential trace routing with matched lengths and target impedances (usually 90Ω or 50Ω). Vias should be minimized on high-frequency signal traces to avoid impedance discontinuities.</p>
        
        <h4>3. Proper Decoupling Capacitors Placement</h4>
        <p>Decoupling capacitors must be placed as close as physically possible to the power pins of the ICs. Routing a power trace through the capacitor pad before reaching the pin ensures high-frequency noise is successfully shunted to the ground plane.</p>
        
        <p>At Leon's Integrations, our designers leverage advanced CAD simulations to check signal integrity (SI) and thermal dispersion patterns before releasing layouts to fabrication lines.</p>
      `
    },
    {
      id: "mock-3",
      title: "Transitioning from Prototype to NPI: A Sourcing Checklist",
      slug: "transitioning-prototype-to-npi-checklist",
      excerpt: "A complete checklist for smooth New Product Introduction, covering component stencil tolerances, BOM scrubbing for obsolescence, and testing fixture designs.",
      coverImage: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=600&auto=format&fit=crop&q=80",
      publishedAt: new Date("2026-04-28T00:00:00.000Z"),
      content: `
        <p>Successfully assembling three hand-soldered prototypes in a lab is vastly different from running ten thousand units on an automated SMT assembly line. Transitioning a design from engineering prototype to New Product Introduction (NPI) requires a structured approach to reduce risk and assembly cycle times.</p>
        
        <h4>The Essential NPI Checklist:</h4>
        
        <h5>1. Bill of Materials (BOM) Scrubbing</h5>
        <p>Check every component for lifecycle status. Are there parts marked as End-of-Life (EOL) or Obsolete? Ensure that at least one alternate package footprint is routed on the board for long lead-time active chips.</p>
        
        <h5>2. Stencil and Solder Mask Clearance</h5>
        <p>Verify that stencil apertures and thermal pad footprints carry the proper solder clearances. Insufficient clearance leads to solder bridging and shorts under QFN and BGA packages.</p>
        
        <h5>3. ICT and Functional Test Fixture Design</h5>
        <p>Never send a product to assembly without a clear test plan. Designing test points (TP) on 100-mil centers enables the fabrication of clean bed-of-nails functional test fixtures, checking power lines and programming chips before boxing.</p>
        
        <p>Leon's Integrations handles full NPI audits on all client designs, delivering comprehensive DFM reviews and thermal reports to ensure flawless high-yield manufacturing.</p>
      `
    }
  ];

  if (!blog && websiteSlug === "leons-integration") {
    blog = MOCK_BLOGS.find(b => b.slug === slug) as any;
  }

  if (!blog) notFound();

  let related: any[] = [];
  if (websiteSlug === "leons-integration") {
    related = MOCK_BLOGS.filter(b => b.slug !== slug);
  } else {
    related = await prisma.blog.findMany({
      where: { websiteId: website.id, status: "published", deletedAt: null, id: { not: blog.id } },
      orderBy: { publishedAt: "desc" },
      take: 3,
      select: { id: true, title: true, slug: true, excerpt: true, coverImage: true, publishedAt: true },
    });
  }

  return (
    <div className="container py-5" style={{ maxWidth: 860 }}>
      <Link href={`/site/${websiteSlug}/blog`} className="text-muted text-decoration-none small mb-4 d-inline-block">
        ← Back to Blog
      </Link>

      {blog.coverImage && (
        <img src={blog.coverImage} alt={blog.title} className="img-fluid rounded shadow mb-4 w-100" style={{ maxHeight: 420, objectFit: "cover" }} />
      )}

      <h1 className="fw-bold mb-3">{blog.title}</h1>

      {blog.publishedAt && (
        <p className="text-muted small mb-4">
          Published {new Date(blog.publishedAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
        </p>
      )}

      {blog.excerpt && (
        <p className="lead text-muted border-start border-primary ps-3 mb-4">{blog.excerpt}</p>
      )}

      {blog.content && (
        <div className="blog-content" style={{ lineHeight: 1.8, fontSize: 16 }}
          dangerouslySetInnerHTML={{ __html: blog.content }} />
      )}

      {related.length > 0 && (
        <div className="mt-5 pt-4 border-top">
          <h4 className="fw-bold mb-4">Related Posts</h4>
          <div className="row g-3">
            {related.map((post) => (
              <div key={post.id} className="col-12 col-md-4">
                <Link href={`/site/${websiteSlug}/blog/${post.slug}`} className="text-decoration-none">
                  <div className="card border-0 shadow-sm h-100 overflow-hidden">
                    {post.coverImage && <img src={post.coverImage} alt={post.title} style={{ height: 140, objectFit: "cover", width: "100%" }} />}
                    <div className="card-body">
                      <h6 className="fw-bold text-dark">{post.title}</h6>
                      {post.excerpt && <p className="text-muted small mb-0">{post.excerpt.slice(0, 80)}…</p>}
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
