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
  const blog = await prisma.blog.findFirst({ where: { websiteId: website.id, slug, status: "published", deletedAt: null } });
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

  const blog = await prisma.blog.findFirst({
    where: { websiteId: website.id, slug, status: "published", deletedAt: null },
  });
  if (!blog) notFound();

  const related = await prisma.blog.findMany({
    where: { websiteId: website.id, status: "published", deletedAt: null, id: { not: blog.id } },
    orderBy: { publishedAt: "desc" },
    take: 3,
    select: { id: true, title: true, slug: true, excerpt: true, coverImage: true, publishedAt: true },
  });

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
