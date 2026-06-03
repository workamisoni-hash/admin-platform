import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ websiteSlug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { websiteSlug } = await params;
  const website = await prisma.website.findFirst({ where: { slug: websiteSlug, status: "active", deletedAt: null } });
  return { title: `Careers — ${website?.name ?? ""}`, description: `Join the team at ${website?.name}. View open positions and internships.` };
}

const JOB_TYPE_LABELS: Record<string, string> = {
  "full-time": "Full Time",
  "part-time": "Part Time",
  "contract": "Contract",
  "internship": "Internship",
};

export default async function CareersPage({ params }: Props) {
  const { websiteSlug } = await params;

  const website = await prisma.website.findFirst({ where: { slug: websiteSlug, status: "active", deletedAt: null } });
  if (!website) notFound();

  const jobs = await prisma.job.findMany({
    where: { websiteId: website.id, status: "active", deletedAt: null },
    orderBy: { createdAt: "desc" },
  });

  // Group by department
  const grouped: Record<string, typeof jobs> = {};
  for (const job of jobs) {
    const dept = job.department ?? "General";
    if (!grouped[dept]) grouped[dept] = [];
    grouped[dept].push(job);
  }

  return (
    <div className="container py-5">
      <div className="text-center mb-5">
        <p className="text-primary fw-bold text-uppercase mb-2" style={{ fontSize: 13, letterSpacing: 2 }}>JOIN US</p>
        <h1 className="fw-bold">Careers at {website.name}</h1>
        <p className="text-muted">We're looking for talented people to join our growing team</p>
      </div>

      {jobs.length === 0 ? (
        <div className="text-center py-5 text-muted">
          <div style={{ fontSize: 48 }}>💼</div>
          <p className="mt-3">No open positions at the moment. Check back soon!</p>
        </div>
      ) : (
        Object.entries(grouped).map(([dept, deptJobs]) => (
          <div key={dept} className="mb-5">
            <h4 className="fw-bold mb-3 pb-2 border-bottom">{dept}</h4>
            <div className="row g-3">
              {deptJobs.map((job) => (
                <div key={job.id} className="col-12">
                  <Link href={`/site/${websiteSlug}/careers/${job.slug}`} className="text-decoration-none">
                    <div className="card border-0 shadow-sm p-4 d-flex flex-row align-items-center justify-content-between"
                      style={{ transition: "box-shadow 0.2s" }}>
                      <div>
                        <h5 className="fw-bold text-dark mb-1">{job.title}</h5>
                        <div className="d-flex flex-wrap gap-2">
                          <span className="badge bg-primary-lt text-primary">{JOB_TYPE_LABELS[job.type] ?? job.type}</span>
                          {job.location && <span className="badge bg-secondary-lt text-secondary">📍 {job.location}</span>}
                          {job.closingDate && (
                            <span className="badge bg-warning-lt text-warning">
                              Closes {new Date(job.closingDate).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                      <span className="btn btn-outline-primary btn-sm ms-3">Apply Now →</span>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
