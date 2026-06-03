import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import JobApplyForm from "./JobApplyForm";

interface Props {
  params: Promise<{ websiteSlug: string; slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { websiteSlug, slug } = await params;
  const website = await prisma.website.findFirst({ where: { slug: websiteSlug, status: "active", deletedAt: null } });
  if (!website) return { title: "Not Found" };
  const job = await prisma.job.findFirst({ where: { websiteId: website.id, slug, status: "active", deletedAt: null } });
  return { title: job ? `${job.title} — ${website.name}` : "Not Found", description: job?.description?.slice(0, 160) ?? undefined };
}

const JOB_TYPE_LABELS: Record<string, string> = {
  "full-time": "Full Time", "part-time": "Part Time", "contract": "Contract", "internship": "Internship",
};

export default async function JobDetailPage({ params }: Props) {
  const { websiteSlug, slug } = await params;

  const website = await prisma.website.findFirst({ where: { slug: websiteSlug, status: "active", deletedAt: null } });
  if (!website) notFound();

  const job = await prisma.job.findFirst({
    where: { websiteId: website.id, slug, status: "active", deletedAt: null },
  });
  if (!job) notFound();

  return (
    <div className="container py-5">
      <Link href={`/site/${websiteSlug}/careers`} className="text-muted text-decoration-none small mb-4 d-inline-block">
        ← Back to Careers
      </Link>

      <div className="row g-5">
        <div className="col-12 col-lg-7">
          <h1 className="fw-bold mb-2">{job.title}</h1>
          <div className="d-flex flex-wrap gap-2 mb-4">
            <span className="badge bg-primary-lt text-primary fs-6">{JOB_TYPE_LABELS[job.type] ?? job.type}</span>
            {job.department && <span className="badge bg-secondary-lt text-secondary fs-6">{job.department}</span>}
            {job.location && <span className="badge bg-info-lt text-info fs-6">📍 {job.location}</span>}
            {job.closingDate && (
              <span className="badge bg-warning-lt text-warning fs-6">
                Closes {new Date(job.closingDate).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
              </span>
            )}
          </div>

          {job.description && (
            <div className="mb-4">
              <h4 className="fw-bold mb-3">Job Description</h4>
              <div style={{ lineHeight: 1.8 }} dangerouslySetInnerHTML={{ __html: job.description }} />
            </div>
          )}

          {job.requirements && (
            <div>
              <h4 className="fw-bold mb-3">Requirements</h4>
              <div style={{ lineHeight: 1.8 }} dangerouslySetInnerHTML={{ __html: job.requirements }} />
            </div>
          )}
        </div>

        <div className="col-12 col-lg-5">
          <div className="card border-0 shadow-sm p-4 sticky-top" style={{ top: 80 }}>
            <h4 className="fw-bold mb-4">Apply for this Position</h4>
            <JobApplyForm jobId={job.id} websiteId={website.id} jobTitle={job.title} />
          </div>
        </div>
      </div>
    </div>
  );
}
