"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/ui/PageHeader";
import DataTable, { Column } from "@/components/ui/DataTable";
import StatusBadge from "@/components/ui/StatusBadge";
import Modal from "@/components/ui/Modal";
import { IconPlus, IconRefresh, IconTrash, IconGlobe, IconShieldCheck } from "@tabler/icons-react";

interface Domain {
  id: string;
  domain: string;
  type: string;
  status: string;
  sslStatus: string;
  isPrimary: boolean;
  createdAt: string;
  website: { name: string };
}

export default function DomainsPage() {
  const [data, setData] = useState<Domain[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ websiteId: "", domain: "", type: "domain", isPrimary: false });
  const [saving, setSaving] = useState(false);
  const [websites, setWebsites] = useState<any[]>([]);
  const [verifying, setVerifying] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const res = await fetch(`/api/admin/domains?page=${page}&limit=20`);
    const d = await res.json();
    if (d.success) { setData(d.data.data); setTotal(d.data.pagination.total); }
    setLoading(false);
  }

  useEffect(() => {
    load();
    fetch("/api/admin/websites?limit=100").then(r => r.json()).then(d => { if (d.success) setWebsites(d.data.data); });
  }, [page]);

  async function handleVerify(id: string) {
    setVerifying(id);
    await fetch(`/api/admin/domains/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "verify" }) });
    setVerifying(null);
    load();
  }

  async function handleSave() {
    setSaving(true);
    const res = await fetch("/api/admin/domains", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const d = await res.json();
    setSaving(false);
    if (d.success) { setModal(false); load(); }
    else alert(d.message);
  }

  const columns: Column<Domain>[] = [
    { key: "domain", label: "Domain", render: (r) => (
      <div className="d-flex align-items-center gap-2">
        <IconGlobe size={16} className="text-primary" />
        <div>
          <div className="fw-semibold">{r.domain}</div>
          {r.isPrimary && <span className="badge bg-success-lt text-success" style={{ fontSize: 10 }}>Primary</span>}
        </div>
      </div>
    )},
    { key: "website", label: "Website", render: (r) => r.website?.name },
    { key: "type", label: "Type", render: (r) => <span className="badge bg-secondary-lt text-secondary">{r.type}</span> },
    { key: "status", label: "DNS Status", render: (r) => <StatusBadge status={r.status} /> },
    { key: "sslStatus", label: "SSL", render: (r) => (
      <div className="d-flex align-items-center gap-1">
        <IconShieldCheck size={14} className={r.sslStatus === "active" ? "text-success" : "text-warning"} />
        <span style={{ fontSize: 12 }}>{r.sslStatus}</span>
      </div>
    )},
    { key: "createdAt", label: "Added", render: (r) => new Date(r.createdAt).toLocaleDateString() },
  ];

  return (
    <div>
      <PageHeader
        title="Domain Management"
        subtitle="Manage domains and DNS verification"
        breadcrumbs={[{ label: "Domains" }]}
        actions={
          <button className="btn btn-primary d-flex align-items-center gap-1" onClick={() => setModal(true)}>
            <IconPlus size={16} /> Add Domain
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
            onSearch={() => {}}
            searchPlaceholder="Search domains..."
            actions={(row) => (
              <div className="d-flex gap-1 justify-content-end">
                <button className="btn btn-sm btn-ghost-primary" title="Verify DNS"
                  disabled={verifying === row.id}
                  onClick={() => handleVerify(row.id)}>
                  {verifying === row.id ? <span className="spinner-border spinner-border-sm" /> : <IconRefresh size={14} />}
                </button>
                <button className="btn btn-sm btn-ghost-danger"
                  onClick={async () => { if (confirm("Remove domain?")) { await fetch(`/api/admin/domains/${row.id}`, { method: "DELETE" }); load(); } }}>
                  <IconTrash size={14} />
                </button>
              </div>
            )}
          />
        </div>
      </div>

      {/* DNS Instructions Card */}
      <div className="card mt-3">
        <div className="card-header"><h3 className="card-title">DNS Setup Instructions</h3></div>
        <div className="card-body">
          <p className="text-muted mb-2">To connect your domain, add the following DNS records at your domain registrar:</p>
          <div className="table-responsive">
            <table className="table table-sm">
              <thead><tr><th>Type</th><th>Name</th><th>Value</th><th>TTL</th></tr></thead>
              <tbody>
                <tr><td><code>A</code></td><td><code>@</code></td><td><code>YOUR_SERVER_IP</code></td><td>3600</td></tr>
                <tr><td><code>CNAME</code></td><td><code>www</code></td><td><code>YOUR_SERVER_IP</code></td><td>3600</td></tr>
              </tbody>
            </table>
          </div>
          <div className="alert alert-info mt-2">DNS propagation can take up to 48 hours. Click "Verify DNS" to check status.</div>
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title="Add Domain"
        footer={
          <>
            <button className="btn btn-ghost-secondary" onClick={() => setModal(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving && <span className="spinner-border spinner-border-sm me-1" />} Add Domain
            </button>
          </>
        }
      >
        <div className="mb-3">
          <label className="form-label">Website *</label>
          <select className="form-select" value={form.websiteId} onChange={(e) => setForm({ ...form, websiteId: e.target.value })}>
            <option value="">Select website</option>
            {websites.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
          </select>
        </div>
        <div className="mb-3">
          <label className="form-label">Domain *</label>
          <input className="form-control" placeholder="example.com" value={form.domain} onChange={(e) => setForm({ ...form, domain: e.target.value })} />
        </div>
        <div className="mb-3">
          <label className="form-label">Type</label>
          <select className="form-select" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
            <option value="domain">Domain</option>
            <option value="subdomain">Subdomain</option>
          </select>
        </div>
        <label className="form-check">
          <input className="form-check-input" type="checkbox" checked={form.isPrimary} onChange={(e) => setForm({ ...form, isPrimary: e.target.checked })} />
          <span className="form-check-label">Set as primary domain</span>
        </label>
      </Modal>
    </div>
  );
}
