"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/ui/PageHeader";
import DataTable, { Column } from "@/components/ui/DataTable";
import StatusBadge from "@/components/ui/StatusBadge";
import Modal from "@/components/ui/Modal";
import { IconPlus, IconEdit, IconTrash, IconEye, IconArrowUp, IconArrowDown } from "@tabler/icons-react";
import MediaSelector from "@/components/builder/MediaSelector";

interface Page {
  id: string;
  title: string;
  slug: string;
  type: string;
  status: string;
  createdAt: string;
  website: { name: string };
  parent: { title: string } | null;
}

const PAGE_TYPES = ["page", "landing", "service", "product", "blog", "contact", "custom"];
const SECTION_TYPES = ["hero", "about", "services", "products", "gallery", "faq", "testimonials", "cta", "contact-form", "blog-list", "video", "team", "timeline", "stats", "custom-html"];

export default function PagesPage() {
  const [data, setData] = useState<Page[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [websiteFilter, setWebsiteFilter] = useState("");
  const [modal, setModal] = useState<"create" | "edit" | "sections" | null>(null);
  const [selected, setSelected] = useState<any>(null);
  const [form, setForm] = useState({ websiteId: "", title: "", slug: "", type: "page", status: "draft", parentId: "", metadata: "" });
  const [sections, setSections] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);
  const [websites, setWebsites] = useState<any[]>([]);
  const [pages, setPages] = useState<any[]>([]);

  async function load(p = page, q = search, wid = websiteFilter) {
    setLoading(true);
    const params = new URLSearchParams({ page: String(p), limit: "20", q, ...(wid ? { websiteId: wid } : {}) });
    const res = await fetch(`/api/admin/pages?${params}`);
    const d = await res.json();
    if (d.success) { setData(d.data.data); setTotal(d.data.pagination.total); }
    setLoading(false);
  }

  useEffect(() => {
    load();
    fetch("/api/admin/websites?limit=100").then(r => r.json()).then(d => { if (d.success) setWebsites(d.data.data); });
    fetch("/api/admin/pages?limit=200").then(r => r.json()).then(d => { if (d.success) setPages(d.data.data); });
  }, [page]);

  async function handleSave() {
    setSaving(true);
    const url = selected ? `/api/admin/pages/${selected.id}` : "/api/admin/pages";
    const method = selected ? "PATCH" : "POST";
    const body = { ...form, parentId: form.parentId || null };
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const d = await res.json();
    setSaving(false);
    if (d.success) { setModal(null); load(); }
    else alert(d.message);
  }

  async function handleSaveSections() {
    setSaving(true);
    const res = await fetch(`/api/admin/pages/${selected.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sections }),
    });
    const d = await res.json();
    setSaving(false);
    if (d.success) { setModal(null); load(); }
    else alert(d.message);
  }

  async function openSections(row: Page) {
    const res = await fetch(`/api/admin/pages/${row.id}`);
    const d = await res.json();
    if (d.success) { setSelected(d.data); setSections(d.data.sections ?? []); setModal("sections"); }
  }

  function addSection(type: string) {
    setSections([...sections, { type, title: "", content: {}, order: sections.length, visible: true }]);
  }

  function moveSection(i: number, dir: -1 | 1) {
    const arr = [...sections];
    const j = i + dir;
    if (j < 0 || j >= arr.length) return;
    [arr[i], arr[j]] = [arr[j], arr[i]];
    setSections(arr.map((s, idx) => ({ ...s, order: idx })));
  }

  const columns: Column<Page>[] = [
    { key: "title", label: "Page", render: (r) => (
      <div className="d-flex align-items-center gap-3">
        {(r as any).metadata ? (
          <img src={(r as any).metadata} alt="" className="rounded border shadow-sm" style={{ width: 48, height: 32, objectFit: "cover", flexShrink: 0 }} />
        ) : (
          <div className="rounded bg-light text-muted d-flex align-items-center justify-content-center border" style={{ width: 48, height: 32, fontSize: 10, flexShrink: 0 }}>No Img</div>
        )}
        <div>
          <div className="fw-semibold">{r.title}</div>
          <div className="text-muted" style={{ fontSize: 12 }}>/{r.slug}</div>
        </div>
      </div>
    )},
    { key: "website", label: "Website", render: (r) => r.website?.name },
    { key: "parent", label: "Parent", render: (r) => r.parent?.title ?? <span className="text-muted">Root</span> },
    { key: "type", label: "Type", render: (r) => <span className="badge bg-secondary-lt text-secondary">{r.type}</span> },
    { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
    { key: "createdAt", label: "Created", render: (r) => new Date(r.createdAt).toLocaleDateString() },
  ];

  return (
    <div>
      <PageHeader
        title="Pages"
        subtitle="Create and manage website pages"
        breadcrumbs={[{ label: "Pages" }]}
        actions={
          <button className="btn btn-primary d-flex align-items-center gap-1"
            onClick={() => { setSelected(null); setForm({ websiteId: "", title: "", slug: "", type: "page", status: "draft", parentId: "", metadata: "" }); setModal("create"); }}>
            <IconPlus size={16} /> New Page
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
            onSearch={(q) => { setSearch(q); setPage(1); load(1, q, websiteFilter); }}
            searchPlaceholder="Search pages..."
            filters={
              <select className="form-select form-select-sm" style={{ width: 180 }}
                value={websiteFilter}
                onChange={(e) => { setWebsiteFilter(e.target.value); setPage(1); load(1, search, e.target.value); }}>
                <option value="">All Websites</option>
                {websites.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
              </select>
            }
            actions={(row) => (
              <div className="d-flex gap-1 justify-content-end">
                <a href={`/admin/builder/${row.id}`} className="btn btn-sm btn-primary d-flex align-items-center gap-1" title="Visual Builder">
                  <IconEdit size={14} /> Design
                </a>
                <button className="btn btn-sm btn-ghost-secondary" title="Quick Edit Sections" onClick={() => openSections(row)}>
                  <IconEye size={14} />
                </button>
                <button className="btn btn-sm btn-ghost-primary" title="Settings"
                  onClick={() => { setSelected(row); setForm({ websiteId: (row as any).websiteId ?? "", title: row.title, slug: row.slug, type: row.type, status: row.status, parentId: (row as any).parentId ?? "", metadata: (row as any).metadata ?? "" }); setModal("edit"); }}>
                  <IconEdit size={14} />
                </button>
                <button className="btn btn-sm btn-ghost-danger"
                  onClick={async () => { if (confirm("Delete page?")) { await fetch(`/api/admin/pages/${row.id}`, { method: "DELETE" }); load(); } }}>
                  <IconTrash size={14} />
                </button>
              </div>
            )}
          />
        </div>
      </div>

      {/* Create/Edit Modal */}
      <Modal open={modal === "create" || modal === "edit"} onClose={() => setModal(null)}
        title={modal === "edit" ? "Edit Page" : "New Page"}
        footer={
          <>
            <button className="btn btn-ghost-secondary" onClick={() => setModal(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving && <span className="spinner-border spinner-border-sm me-1" />}
              {modal === "edit" ? "Save" : "Create"}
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
            <label className="form-label">Title *</label>
            <input className="form-control" value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value, slug: modal === "create" ? e.target.value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "") : form.slug })} />
          </div>
          <div className="col-6">
            <label className="form-label">Slug *</label>
            <input className="form-control" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
          </div>
          <div className="col-6">
            <label className="form-label">Type</label>
            <select className="form-select" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {PAGE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="col-6">
            <label className="form-label">Parent Page</label>
            <select className="form-select" value={form.parentId} onChange={(e) => setForm({ ...form, parentId: e.target.value })}>
              <option value="">None (Root)</option>
              {pages.filter((p) => p.id !== selected?.id).map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select>
          </div>
          <div className="col-6">
            <label className="form-label">Status</label>
            <select className="form-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div className="col-12 mt-2">
            <MediaSelector
              label="Page Featured Image"
              accept="image"
              value={form.metadata}
              onChange={(url) => setForm({ ...form, metadata: url })}
            />
          </div>
        </div>
      </Modal>

      {/* Sections Builder Modal */}
      <Modal open={modal === "sections"} onClose={() => setModal(null)} title={`Section Builder — ${selected?.title}`} size="xl"
        footer={
          <>
            <button className="btn btn-ghost-secondary" onClick={() => setModal(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSaveSections} disabled={saving}>
              {saving && <span className="spinner-border spinner-border-sm me-1" />} Save Sections
            </button>
          </>
        }
      >
        <div className="row g-3">
          <div className="col-4">
            <h6>Add Section</h6>
            <div className="list-group">
              {SECTION_TYPES.map((t) => (
                <button key={t} className="list-group-item list-group-item-action py-2" style={{ fontSize: 13, textTransform: "capitalize" }}
                  onClick={() => addSection(t)}>
                  + {t.replace(/-/g, " ")}
                </button>
              ))}
            </div>
          </div>
          <div className="col-8">
            <h6>Page Sections ({sections.length})</h6>
            {sections.length === 0 ? (
              <div className="text-center text-muted py-4 border rounded">No sections yet. Add from the left panel.</div>
            ) : (
              sections.map((s, i) => (
                <div key={i} className="card mb-2">
                  <div className="card-body py-2 px-3 d-flex align-items-center gap-2">
                    <div className="flex-fill">
                      <span className="badge bg-primary-lt text-primary me-2" style={{ textTransform: "capitalize" }}>{s.type}</span>
                      <input className="form-control form-control-sm d-inline-block" style={{ width: 200 }}
                        placeholder="Section title" value={s.title ?? ""}
                        onChange={(e) => { const arr = [...sections]; arr[i] = { ...arr[i], title: e.target.value }; setSections(arr); }} />
                    </div>
                    <div className="d-flex gap-1">
                      <button className="btn btn-sm btn-ghost-secondary" onClick={() => moveSection(i, -1)} disabled={i === 0}><IconArrowUp size={12} /></button>
                      <button className="btn btn-sm btn-ghost-secondary" onClick={() => moveSection(i, 1)} disabled={i === sections.length - 1}><IconArrowDown size={12} /></button>
                      <label className="form-check form-switch mb-0">
                        <input className="form-check-input" type="checkbox" checked={s.visible}
                          onChange={(e) => { const arr = [...sections]; arr[i] = { ...arr[i], visible: e.target.checked }; setSections(arr); }} />
                      </label>
                      <button className="btn btn-sm btn-ghost-danger" onClick={() => setSections(sections.filter((_, j) => j !== i))}>
                        <IconTrash size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
