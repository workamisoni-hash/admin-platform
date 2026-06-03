"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/ui/PageHeader";
import DataTable, { Column } from "@/components/ui/DataTable";
import StatusBadge from "@/components/ui/StatusBadge";
import Modal from "@/components/ui/Modal";
import { IconPlus, IconEdit, IconTrash, IconGripVertical } from "@tabler/icons-react";

interface Menu {
  id: string;
  name: string;
  type: string;
  status: string;
  createdAt: string;
  website: { name: string };
  items: any[];
}

export default function MenusPage() {
  const [data, setData] = useState<Menu[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<"create" | "edit" | null>(null);
  const [selected, setSelected] = useState<Menu | null>(null);
  const [form, setForm] = useState({ websiteId: "", name: "", type: "header" });
  const [items, setItems] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);
  const [websites, setWebsites] = useState<any[]>([]);

  async function load() {
    setLoading(true);
    const res = await fetch(`/api/admin/menus?page=${page}&limit=20`);
    const d = await res.json();
    if (d.success) { setData(d.data.data); setTotal(d.data.pagination.total); }
    setLoading(false);
  }

  useEffect(() => {
    load();
    fetch("/api/admin/websites?limit=100").then(r => r.json()).then(d => { if (d.success) setWebsites(d.data.data); });
  }, [page]);

  function addItem() {
    setItems([...items, { label: "", url: "", target: "_self", enabled: true, order: items.length }]);
  }

  async function handleSave() {
    setSaving(true);
    const res = await fetch("/api/admin/menus", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, items }) });
    const d = await res.json();
    setSaving(false);
    if (d.success) { setModal(null); load(); }
    else alert(d.message);
  }

  const columns: Column<Menu>[] = [
    { key: "name", label: "Menu", render: (r) => <div className="fw-semibold">{r.name}</div> },
    { key: "website", label: "Website", render: (r) => r.website?.name },
    { key: "type", label: "Type", render: (r) => <span className="badge bg-secondary-lt text-secondary">{r.type}</span> },
    { key: "items", label: "Items", render: (r) => <span className="badge bg-blue-lt text-blue">{r.items?.length ?? 0} items</span> },
    { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
    { key: "createdAt", label: "Created", render: (r) => new Date(r.createdAt).toLocaleDateString() },
  ];

  return (
    <div>
      <PageHeader
        title="Menu Builder"
        subtitle="Create and manage navigation menus"
        breadcrumbs={[{ label: "Menus" }]}
        actions={
          <button className="btn btn-primary d-flex align-items-center gap-1"
            onClick={() => { setSelected(null); setForm({ websiteId: "", name: "", type: "header" }); setItems([]); setModal("create"); }}>
            <IconPlus size={16} /> New Menu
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
            actions={(row) => (
              <div className="d-flex gap-1 justify-content-end">
                <button className="btn btn-sm btn-ghost-primary"
                  onClick={() => { setSelected(row); setForm({ websiteId: (row as any).websiteId, name: row.name, type: row.type }); setItems(row.items ?? []); setModal("edit"); }}>
                  <IconEdit size={14} />
                </button>
                <button className="btn btn-sm btn-ghost-danger"
                  onClick={async () => { if (confirm("Delete menu?")) { await fetch(`/api/admin/menus/${row.id}`, { method: "DELETE" }); load(); } }}>
                  <IconTrash size={14} />
                </button>
              </div>
            )}
          />
        </div>
      </div>

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal === "edit" ? "Edit Menu" : "New Menu"} size="lg"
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
        <div className="row g-3 mb-4">
          <div className="col-4">
            <label className="form-label">Website *</label>
            <select className="form-select" value={form.websiteId} onChange={(e) => setForm({ ...form, websiteId: e.target.value })}>
              <option value="">Select website</option>
              {websites.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
          </div>
          <div className="col-4">
            <label className="form-label">Menu Name *</label>
            <input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="col-4">
            <label className="form-label">Type</label>
            <select className="form-select" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {["header", "footer", "mobile", "sidebar"].map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>

        <div className="d-flex justify-content-between align-items-center mb-2">
          <h6 className="mb-0">Menu Items ({items.length})</h6>
          <button className="btn btn-sm btn-outline-primary" onClick={addItem}><IconPlus size={14} /> Add Item</button>
        </div>

        {items.map((item, i) => (
          <div key={i} className="card mb-2">
            <div className="card-body py-2 px-3">
              <div className="row g-2 align-items-center">
                <div className="col-auto text-muted"><IconGripVertical size={14} /></div>
                <div className="col-3">
                  <input className="form-control form-control-sm" placeholder="Label" value={item.label}
                    onChange={(e) => { const arr = [...items]; arr[i] = { ...arr[i], label: e.target.value }; setItems(arr); }} />
                </div>
                <div className="col-4">
                  <input className="form-control form-control-sm" placeholder="URL or /page-slug" value={item.url ?? ""}
                    onChange={(e) => { const arr = [...items]; arr[i] = { ...arr[i], url: e.target.value }; setItems(arr); }} />
                </div>
                <div className="col-2">
                  <select className="form-select form-select-sm" value={item.target}
                    onChange={(e) => { const arr = [...items]; arr[i] = { ...arr[i], target: e.target.value }; setItems(arr); }}>
                    <option value="_self">Same tab</option>
                    <option value="_blank">New tab</option>
                  </select>
                </div>
                <div className="col-2 d-flex align-items-center gap-1">
                  <label className="form-check mb-0">
                    <input className="form-check-input" type="checkbox" checked={item.enabled}
                      onChange={(e) => { const arr = [...items]; arr[i] = { ...arr[i], enabled: e.target.checked }; setItems(arr); }} />
                  </label>
                  <button className="btn btn-sm btn-ghost-danger p-1" onClick={() => setItems(items.filter((_, j) => j !== i))}>
                    <IconTrash size={12} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </Modal>
    </div>
  );
}
