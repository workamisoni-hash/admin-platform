"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/ui/PageHeader";
import DataTable, { Column } from "@/components/ui/DataTable";
import StatusBadge from "@/components/ui/StatusBadge";
import Modal from "@/components/ui/Modal";
import { IconPlus, IconEdit, IconTrash, IconWorld, IconSettings, IconEye } from "@tabler/icons-react";

interface Website {
  id: string;
  name: string;
  slug: string;
  businessType: string;
  status: string;
  createdAt: string;
  domains: any[];
  modules: any[];
}

const MODULES_LIST = [
  "cms", "page-builder", "menu-builder", "form-builder",
  "products", "services", "blogs", "crm", "hr",
  "analytics", "notifications", "seo", "media", "domains",
];

export default function WebsitesPage() {
  const [data, setData] = useState<Website[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<"create" | "edit" | "modules" | null>(null);
  const [selected, setSelected] = useState<Website | null>(null);
  const [form, setForm] = useState({ name: "", slug: "", businessType: "", status: "active" });
  const [saving, setSaving] = useState(false);

  async function load(p = page, q = search) {
    setLoading(true);
    const res = await fetch(`/api/admin/websites?page=${p}&limit=20&q=${q}`);
    const d = await res.json();
    if (d.success) { setData(d.data.data); setTotal(d.data.pagination.total); }
    setLoading(false);
  }

  useEffect(() => { load(); }, [page]);

  async function handleSave() {
    setSaving(true);
    const url = selected ? `/api/admin/websites/${selected.id}` : "/api/admin/websites";
    const method = selected ? "PATCH" : "POST";
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const d = await res.json();
    setSaving(false);
    if (d.success) { setModal(null); load(); }
    else alert(d.message);
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this website?")) return;
    await fetch(`/api/admin/websites/${id}`, { method: "DELETE" });
    load();
  }

  async function handleModuleSave(websiteId: string, modules: { module: string; enabled: boolean }[]) {
    await fetch(`/api/admin/websites/${websiteId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ modules }),
    });
    load();
    setModal(null);
  }

  const columns: Column<Website>[] = [
    { key: "name", label: "Name", render: (r) => (
      <div>
        <div className="fw-semibold d-flex align-items-center gap-1">
          <IconWorld size={14} className="text-primary" /> {r.name}
        </div>
        <div className="text-muted" style={{ fontSize: 12 }}>{r.slug}</div>
      </div>
    )},
    { key: "businessType", label: "Type", render: (r) => r.businessType || <span className="text-muted">—</span> },
    { key: "domains", label: "Domain", render: (r) => r.domains?.[0]?.domain ?? <span className="text-muted">No domain</span> },
    { key: "modules", label: "Modules", render: (r) => (
      <span className="badge bg-blue-lt text-blue">{r.modules?.filter((m: any) => m.enabled).length ?? 0} active</span>
    )},
    { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
    { key: "createdAt", label: "Created", render: (r) => new Date(r.createdAt).toLocaleDateString() },
  ];

  return (
    <div>
      <PageHeader
        title="Websites"
        subtitle="Manage all websites in your platform"
        breadcrumbs={[{ label: "Websites" }]}
        actions={
          <button className="btn btn-primary d-flex align-items-center gap-1"
            onClick={() => { setSelected(null); setForm({ name: "", slug: "", businessType: "", status: "active" }); setModal("create"); }}>
            <IconPlus size={16} /> New Website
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
            onSearch={(q) => { setSearch(q); setPage(1); load(1, q); }}
            searchPlaceholder="Search websites..."
            actions={(row) => (
              <div className="d-flex gap-1 justify-content-end">
                <a className="btn btn-sm btn-ghost-info" title="Preview Website"
                  href={`/site/${row.slug}`} target="_blank" rel="noopener noreferrer">
                  <IconEye size={14} />
                </a>
                <button className="btn btn-sm btn-ghost-secondary" title="Modules"
                  onClick={() => { setSelected(row); setModal("modules"); }}>
                  <IconSettings size={14} />
                </button>
                <button className="btn btn-sm btn-ghost-primary" title="Edit"
                  onClick={() => { setSelected(row); setForm({ name: row.name, slug: row.slug, businessType: row.businessType ?? "", status: row.status }); setModal("edit"); }}>
                  <IconEdit size={14} />
                </button>
                <button className="btn btn-sm btn-ghost-danger" title="Delete"
                  onClick={() => handleDelete(row.id)}>
                  <IconTrash size={14} />
                </button>
              </div>
            )}
          />
        </div>
      </div>

      {/* Create/Edit Modal */}
      <Modal
        open={modal === "create" || modal === "edit"}
        onClose={() => setModal(null)}
        title={modal === "edit" ? "Edit Website" : "New Website"}
        footer={
          <>
            <button className="btn btn-ghost-secondary" onClick={() => setModal(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? <span className="spinner-border spinner-border-sm me-1" /> : null}
              {modal === "edit" ? "Save Changes" : "Create Website"}
            </button>
          </>
        }
      >
        <div className="mb-3">
          <label className="form-label">Website Name *</label>
          <input className="form-control" value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value, slug: modal === "create" ? e.target.value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "") : form.slug })} />
        </div>
        <div className="mb-3">
          <label className="form-label">Slug *</label>
          <input className="form-control" value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })} />
        </div>
        <div className="mb-3">
          <label className="form-label">Business Type</label>
          <select className="form-select" value={form.businessType}
            onChange={(e) => setForm({ ...form, businessType: e.target.value })}>
            <option value="">Select type</option>
            {["Corporate", "E-Commerce", "Portfolio", "Blog", "SaaS", "Agency", "Healthcare", "Education", "Real Estate", "Other"].map((t) => (
              <option key={t} value={t.toLowerCase()}>{t}</option>
            ))}
          </select>
        </div>
        <div className="mb-3">
          <label className="form-label">Status</label>
          <select className="form-select" value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </Modal>

      {/* Modules Modal */}
      {selected && (
        <ModulesModal
          open={modal === "modules"}
          website={selected}
          onClose={() => setModal(null)}
          onSave={handleModuleSave}
        />
      )}
    </div>
  );
}

function ModulesModal({ open, website, onClose, onSave }: {
  open: boolean; website: Website;
  onClose: () => void; onSave: (id: string, modules: any[]) => void;
}) {
  const [enabled, setEnabled] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    MODULES_LIST.forEach((m) => {
      map[m] = website.modules?.find((wm: any) => wm.module === m)?.enabled ?? false;
    });
    return map;
  });

  return (
    <Modal open={open} onClose={onClose} title={`Modules — ${website.name}`}
      footer={
        <>
          <button className="btn btn-ghost-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => onSave(website.id, Object.entries(enabled).map(([module, e]) => ({ module, enabled: e })))}>
            Save Modules
          </button>
        </>
      }
    >
      <div className="row g-2">
        {MODULES_LIST.map((m) => (
          <div key={m} className="col-6">
            <label className="form-check form-switch">
              <input className="form-check-input" type="checkbox" checked={enabled[m] ?? false}
                onChange={(e) => setEnabled({ ...enabled, [m]: e.target.checked })} />
              <span className="form-check-label" style={{ textTransform: "capitalize" }}>{m.replace(/-/g, " ")}</span>
            </label>
          </div>
        ))}
      </div>
    </Modal>
  );
}
