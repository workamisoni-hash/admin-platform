import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ websiteSlug: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { websiteSlug } = await params;
  const website = await prisma.website.findFirst({
    where: { slug: websiteSlug, status: "active", deletedAt: null },
  });
  return { title: `Blog — ${website?.name ?? ""}`, description: `Latest articles and insights from ${website?.name}` };
}

export default async function BlogListPage({ params, searchParams }: Props) {
  const { websiteSlug } = await params;
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, parseInt(pageParam ?? "1"));
  const limit = 9;

  const website = await prisma.website.findFirst({
    where: { slug: websiteSlug, status: "active", deletedAt: null },
  });
  if (!website) notFound();

  const skip = (page - 1) * limit;
  let [dbBlogs, total] = await Promise.all([
    prisma.blog.findMany({
      where: { websiteId: website.id, status: "published", deletedAt: null },
      orderBy: { publishedAt: "desc" },
      skip,
      take: limit,
      select: { id: true, title: true, slug: true, excerpt: true, coverImage: true, publishedAt: true },
    }),
    prisma.blog.count({ where: { websiteId: website.id, status: "published", deletedAt: null } }),
  ]);

  const MOCK_BLOGS = [
    {
      id: "mock-1",
      title: "The Future of Industrial Automation: IoT & IIoT Integration",
      slug: "future-of-industrial-automation-iot-iiot",
      excerpt: "Explore how integrating smart IoT sensors and microcontrollers with legacy PLC systems is driving efficiency and visibility across modern factory floors.",
      coverImage: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&auto=format&fit=crop&q=80",
      publishedAt: new Date("2026-06-01T00:00:00.000Z")
    },
    {
      id: "mock-2",
      title: "Critical Design Principles for Multi-Layer High-Frequency PCBs",
      slug: "critical-design-principles-multilayer-pcb",
      excerpt: "From trace routing impedance control to proper power/ground stackup planning, learn the essential rules our engineers use to ensure high signal integrity.",
      coverImage: "https://images.unsplash.com/photo-1555664424-778a1e5e1b48?w=600&auto=format&fit=crop&q=80",
      publishedAt: new Date("2026-05-15T00:00:00.000Z")
    },
    {
      id: "mock-3",
      title: "Transitioning from Prototype to NPI: A Sourcing Checklist",
      slug: "transitioning-prototype-to-npi-checklist",
      excerpt: "A complete checklist for smooth New Product Introduction, covering component stencil tolerances, BOM scrubbing for obsolescence, and testing fixture designs.",
      coverImage: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=600&auto=format&fit=crop&q=80",
      publishedAt: new Date("2026-04-28T00:00:00.000Z")
    }
  ];

  let blogs = dbBlogs;
  if (websiteSlug === "leons-integration") {
    const existingSlugs = new Set(blogs.map(b => b.slug));
    const mocksToAdd = MOCK_BLOGS.filter(mb => !existingSlugs.has(mb.slug));
    blogs = [...blogs, ...mocksToAdd];
    total = total + mocksToAdd.length;
  }

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="container py-5">
      <div className="text-center mb-5">
        <p className="text-primary fw-bold text-uppercase mb-2" style={{ fontSize: 13, letterSpacing: 2 }}>INSIGHTS</p>
        <h1 className="fw-bold">Latest Blog Posts</h1>
        <p className="text-muted">Stay updated with our latest articles and news</p>
      </div>

      {blogs.length === 0 ? (
        <div className="text-center py-5 text-muted">
          <div style={{ fontSize: 48 }}>📝</div>
          <p className="mt-3">No blog posts published yet.</p>
        </div>
      ) : (
        <div className="row g-4">
          {blogs.map((blog) => (
            <div key={blog.id} className="col-12 col-md-6 col-lg-4">
              <Link href={`/site/${websiteSlug}/blog/${blog.slug}`} className="text-decoration-none">
                <div className="premium-card h-100 d-flex flex-column bg-white">
                  {blog.coverImage && (
                    <div className="img-zoom-container" style={{ height: 200, borderRadius: "16px 16px 0 0" }}>
                      <img src={blog.coverImage} alt={blog.title} className="w-100 h-100" style={{ objectFit: "cover" }} />
                    </div>
                  )}
                  <div className="card-body p-4 d-flex flex-column flex-grow-1">
                    {blog.publishedAt && (
                      <p className="text-muted small mb-2">
                        {new Date(blog.publishedAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                      </p>
                    )}
                    <h5 className="fw-bold text-dark mb-3" style={{ lineHeight: 1.4 }}>{blog.title}</h5>
                    {blog.excerpt && <p className="text-muted small mb-4 flex-grow-1" style={{ lineHeight: 1.6 }}>{blog.excerpt}</p>}
                    <span className="text-primary fw-semibold small mt-auto">Read More →</span>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="d-flex justify-content-center gap-2 mt-5">
          {page > 1 && (
            <Link href={`/site/${websiteSlug}/blog?page=${page - 1}`} className="btn btn-outline-primary">← Previous</Link>
          )}
          <span className="btn btn-light disabled">Page {page} of {totalPages}</span>
          {page < totalPages && (
            <Link href={`/site/${websiteSlug}/blog?page=${page + 1}`} className="btn btn-outline-primary">Next →</Link>
          )}
        </div>
      )}
    </div>
  );
}
