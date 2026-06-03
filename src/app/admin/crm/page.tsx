"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/ui/PageHeader";
import DataTable, { Column } from "@/components/ui/DataTable";
import StatusBadge from "@/components/ui/StatusBadge";
import Modal from "@/components/ui/Modal";
import { IconPlus, IconEye, IconEdit, IconTrash, IconNote } from "@tabler/icons-react";

interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  source: string;
  status: string;
  priority: string;
  createdAt: string;
  website: { name: string };
  assignedUser: { name: string } | null;
  notes: any[];
}

const STATUSES = ["new", "open", "assigned", "converted", "lost", "closed"];
const PRIORITIES = ["low", "medium", "high"];

export default function CRMPage() {
  const [data, setData] = useState<Lead[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [modal, setModal] = useState<"view" | "edit" | "create" | null>(null);
  const [selected, setSelected] = useState<Lead | null>(null);
  const [form, setForm] = useState({ websiteId: "", name: "", email: "", phone: "", source: "", status: "new", priority: "medium" });
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [websites, setWebsites] = useState<any[]>([]);

  async function load(p = page, q = search, s = statusFilter) {
    setLoading(true);
    const params = new URLSearchParams({ page: String(p), limit: "20", q, ...(s ? { status: s } : {}) });
    const res = await fetch(`/api/admin/leads?${params}`);
    const d = await res.json();
    if (d.success) { setData(d.data.data); setTotal(d.data.pagination.total); }
    setLoading(false);
  }

  useEffect(() => {
    load();
    fetch("/api/admin/websites?limit=100").then(r => r.json()).then(d => { if (d.success) setWebsites(d.data.data); });
  }, [page]);

  async function handleSave() {
    setSaving(true);
    const url = selected ? `/api/admin/leads/${selected.id}` : "/api/admin/leads";
    const method = selected ? "PATCH" : "POST";
    const body = selected ? { status: form.status, priority: form.priority, note: note || undefined } : form;
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const d = await res.json();
    setSaving(false);
    if (d.success) { setModal(null); setNote(""); load(); }
    else alert(d.message);
  }

  const columns: Column<Lead>[] = [
    { key: "name", label: "Lead", render: (r) => (
      <div>
        <div className="fw-semibold">{r.name}</div>
        <div className="text-muted" style={{ fontSize: 12 }}>{r.email}</div>
      </div>
    )},
    { key: "phone", label: "Phone", render: (r) => r.phone || <span className="text-muted">—</span> },
    { key: "website", label: "Website", render: (r) => r.website?.name },
    { key: "source", label: "Source", render: (r) => r.source || <span className="text-muted">—</span> },
    { key: "priority", label: "Priority", render: (r) => (
      <span className={`badge bg-${r.priority === "high" ? "danger" : r.priority === "medium" ? "warning" : "secondary"}-lt text-${r.priority === "high" ? "danger" : r.priority === "medium" ? "warning" : "secondary"}`}>
        {r.priority}
      </span>
    )},
    { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
    { key: "createdAt", label: "Date", render: (r) => new Date(r.createdAt).toLocaleDateString() },
  ];

  return (
    <div>
      <PageHeader
        title="CRM — Leads"
        subtitle="Manage all leads and follow-ups"
        breadcrumbs={[{ label: "CRM" }]}
        actions={
          <button className="btn btn-primary d-flex align-items-center gap-1"
            onClick={() => { setSelected(null); setForm({ websiteId: "", name: "", email: "", phone: "", source: "", status: "new", priority: "medium" }); setModal("create"); }}>
            <IconPlus size={16} /> New Lead
          </button>
        }
      />

      <div className="card">
        <div className="card-body">
          <DataTable
            columns={columns}
            data={data}
            total={total}
            page={page}
            limit={20}
            loading={loading}
            onPageChange={setPage}
            onSearch={(q) => { setSearch(q); setPage(1); load(1, q, statusFilter); }}
            searchPlaceholder="Search leads..."
            filters={
              <select className="form-select form-select-sm" style={{ width: 160 }}
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setPage(1); load(1, search, e.target.value); }}>
                <option value="">All Statuses</option>
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            }
            actions={(row) => (
              <div className="d-flex gap-1 justify-content-end">
                <button className="btn btn-sm btn-ghost-primary" title="View/Edit"
                  onClick={() => { setSelected(row); setForm({ ...form, status: row.status, priority: row.priority }); setModal("edit"); }}>
                  <IconEdit size={14} />
                </button>
                <button className="btn btn-sm btn-ghost-danger" title="Delete"
                  onClick={async () => { if (confirm("Delete lead?")) { await fetch(`/api/admin/leads/${row.id}`, { method: "DELETE" }); load(); } }}>
                  <IconTrash size={14} />
                </button>
              </div>
            )}
          />
        </div>
      </div>

      {/* Create Modal */}
      <Modal open={modal === "create"} onClose={() => setModal(null)} title="New Lead"
        footer={
          <>
            <button className="btn btn-ghost-secondary" onClick={() => setModal(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving && <span className="spinner-border spinner-border-sm me-1" />} Create Lead
            </button>
          </>
        }
      >
        <div className="row g-3">
          <div className="col-12">
            <label className="form-label">Website *</label>
            <select className="form-select" value={form.websiteId} onChange={(e) => setForm({ ...form, websiteId: e.target.value })}>
              <option value="">Select website</option>
              {websites.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
          </div>
          <div className="col-12">
            <label className="form-label">Name *</label>
            <input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="col-6">
            <label className="form-label">Email</label>
            <input className="form-control" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="col-6">
            <label className="form-label">Phone</label>
            <input className="form-control" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div className="col-6">
            <label className="form-label">Source</label>
            <select className="form-select" value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })}>
              <option value="">Select source</option>
              {["website", "form", "whatsapp", "email", "phone", "referral", "social", "other"].map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="col-6">
            <label className="form-label">Priority</label>
            <select className="form-select" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
              {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </div>
      </Modal>

      {/* Edit Modal */}
      <Modal open={modal === "edit"} onClose={() => setModal(null)} title={`Update Lead — ${selected?.name}`}
        footer={
          <>
            <button className="btn btn-ghost-secondary" onClick={() => setModal(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving && <span className="spinner-border spinner-border-sm me-1" />} Save
            </button>
          </>
        }
      >
        <div className="row g-3">
          <div className="col-6">
            <label className="form-label">Status</label>
            <select className="form-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="col-6">
            <label className="form-label">Priority</label>
            <select className="form-select" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
              {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div className="col-12">
            <label className="form-label">Add Note</label>
            <textarea className="form-control" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a follow-up note..." />
          </div>
          {selected?.notes?.length ? (
            <div className="col-12">
              <label className="form-label">Previous Notes</label>
              <div className="list-group list-group-flush">
                {selected.notes.map((n: any) => (
                  <div key={n.id} className="list-group-item px-0 py-2">
                    <div style={{ fontSize: 13 }}>{n.note}</div>
                    <div className="text-muted" style={{ fontSize: 11 }}>{new Date(n.createdAt).toLocaleString()}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </Modal>
    </div>
  );
}
