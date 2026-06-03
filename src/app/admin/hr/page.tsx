"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/ui/PageHeader";
import DataTable, { Column } from "@/components/ui/DataTable";
import StatusBadge from "@/components/ui/StatusBadge";
import Modal from "@/components/ui/Modal";
import { IconPlus, IconEdit, IconTrash, IconBriefcase, IconUsers } from "@tabler/icons-react";

interface Job {
  id: string;
  title: string;
  type: string;
  department: string;
  location: string;
  status: string;
  createdAt: string;
  website: { name: string };
  _count: { applications: number };
}

export default function HRPage() {
  const [tab, setTab] = useState<"jobs" | "applications">("jobs");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ websiteId: "", title: "", slug: "", type: "full-time", department: "", location: "", description: "", requirements: "", status: "active" });
  const [saving, setSaving] = useState(false);
  const [websites, setWebsites] = useState<any[]>([]);

  async function loadJobs() {
    setLoading(true);
    const res = await fetch(`/api/admin/hr/jobs?page=${page}&limit=20`);
    const d = await res.json();
    if (d.success) { setJobs(d.data.data); setTotal(d.data.pagination.total); }
    setLoading(false);
  }

  async function loadApplications() {
    setLoading(true);
    const res = await fetch(`/api/admin/hr/applications?page=${page}&limit=20`);
    const d = await res.json();
    if (d.success) { setApplications(d.data.data); setTotal(d.data.pagination.total); }
    setLoading(false);
  }

  useEffect(() => {
    if (tab === "jobs") loadJobs();
    else loadApplications();
    fetch("/api/admin/websites?limit=100").then(r => r.json()).then(d => { if (d.success) setWebsites(d.data.data); });
  }, [tab, page]);

  async function handleSave() {
    setSaving(true);
    const res = await fetch("/api/admin/hr/jobs", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const d = await res.json();
    setSaving(false);
    if (d.success) { setModal(false); loadJobs(); }
    else alert(d.message);
  }

  async function updateAppStatus(id: string, status: string) {
    await fetch("/api/admin/hr/applications", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status }) });
    loadApplications();
  }

  const jobColumns: Column<Job>[] = [
    { key: "title", label: "Job", render: (r) => (
      <div>
        <div className="fw-semibold d-flex align-items-center gap-1"><IconBriefcase size={14} className="text-primary" /> {r.title}</div>
        <div className="text-muted" style={{ fontSize: 12 }}>{r.type} · {r.department}</div>
      </div>
    )},
    { key: "website", label: "Website", render: (r) => r.website?.name },
    { key: "location", label: "Location", render: (r) => r.location || <span className="text-muted">Remote</span> },
    { key: "_count", label: "Applications", render: (r) => <span className="badge bg-blue-lt text-blue">{r._count?.applications ?? 0}</span> },
    { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
    { key: "createdAt", label: "Posted", render: (r) => new Date(r.createdAt).toLocaleDateString() },
  ];

  const appColumns: Column<any>[] = [
    { key: "name", label: "Applicant", render: (r) => (
      <div>
        <div className="fw-semibold">{r.name}</div>
        <div className="text-muted" style={{ fontSize: 12 }}>{r.email}</div>
      </div>
    )},
    { key: "job", label: "Job", render: (r) => r.job?.title },
    { key: "phone", label: "Phone", render: (r) => r.phone || <span className="text-muted">—</span> },
    { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
    { key: "createdAt", label: "Applied", render: (r) => new Date(r.createdAt).toLocaleDateString() },
  ];

  return (
    <div>
      <PageHeader
        title="HR / Careers"
        subtitle="Manage job postings and applications"
        breadcrumbs={[{ label: "HR" }]}
        actions={
          tab === "jobs" ? (
            <button className="btn btn-primary d-flex align-items-center gap-1" onClick={() => setModal(true)}>
              <IconPlus size={16} /> Post Job
            </button>
          ) : null
        }
      />

      <div className="card mb-3">
        <div className="card-header">
          <ul className="nav nav-tabs card-header-tabs">
            <li className="nav-item">
              <button className={`nav-link ${tab === "jobs" ? "active" : ""}`} onClick={() => { setTab("jobs"); setPage(1); }}>
                <IconBriefcase size={14} className="me-1" /> Jobs
              </button>
            </li>
            <li className="nav-item">
              <button className={`nav-link ${tab === "applications" ? "active" : ""}`} onClick={() => { setTab("applications"); setPage(1); }}>
                <IconUsers size={14} className="me-1" /> Applications
              </button>
            </li>
          </ul>
        </div>
        <div className="card-body">
          {tab === "jobs" ? (
            <DataTable
              columns={jobColumns}
              data={jobs}
              total={total}
              page={page}
              limit={20}
              loading={loading}
              onPageChange={setPage}
              onSearch={() => {}}
              actions={(row) => (
                <div className="d-flex gap-1 justify-content-end">
                  <button className="btn btn-sm btn-ghost-danger"
                    onClick={async () => { if (confirm("Delete job?")) { await fetch(`/api/admin/hr/jobs/${row.id}`, { method: "DELETE" }); loadJobs(); } }}>
                    <IconTrash size={14} />
                  </button>
                </div>
              )}
            />
          ) : (
            <DataTable
              columns={appColumns}
              data={applications}
              total={total}
              page={page}
              limit={20}
              loading={loading}
              onPageChange={setPage}
              actions={(row) => (
                <select className="form-select form-select-sm" style={{ width: 130 }} value={row.status}
                  onChange={(e) => updateAppStatus(row.id, e.target.value)}>
                  {["applied", "reviewing", "interview", "hired", "rejected"].map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              )}
            />
          )}
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title="Post New Job" size="lg"
        footer={
          <>
            <button className="btn btn-ghost-secondary" onClick={() => setModal(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving && <span className="spinner-border spinner-border-sm me-1" />} Post Job
            </button>
          </>
        }
      >
        <div className="row g-3">
          <div className="col-6">
            <label className="form-label">Website *</label>
            <select className="form-select" value={form.websiteId} onChange={(e) => setForm({ ...form, websiteId: e.target.value })}>
              <option value="">Select website</option>
              {websites.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
          </div>
          <div className="col-6">
            <label className="form-label">Job Title *</label>
            <input className="form-control" value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value, slug: e.target.value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "") })} />
          </div>
          <div className="col-4">
            <label className="form-label">Type</label>
            <select className="form-select" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {["full-time", "part-time", "contract", "internship"].map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="col-4">
            <label className="form-label">Department</label>
            <input className="form-control" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
          </div>
          <div className="col-4">
            <label className="form-label">Location</label>
            <input className="form-control" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          </div>
          <div className="col-12">
            <label className="form-label">Description</label>
            <textarea className="form-control" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="col-12">
            <label className="form-label">Requirements</label>
            <textarea className="form-control" rows={3} value={form.requirements} onChange={(e) => setForm({ ...form, requirements: e.target.value })} />
          </div>
        </div>
      </Modal>
    </div>
  );
}
