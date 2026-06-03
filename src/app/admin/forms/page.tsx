"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/ui/PageHeader";
import DataTable, { Column } from "@/components/ui/DataTable";
import StatusBadge from "@/components/ui/StatusBadge";
import Modal from "@/components/ui/Modal";
import { IconPlus, IconEdit, IconTrash, IconArrowUp, IconArrowDown } from "@tabler/icons-react";

interface Form {
  id: string;
  name: string;
  slug: string;
  submitAction: string;
  status: string;
  createdAt: string;
  website: { name: string };
  fields: any[];
  _count: { submissions: number };
}

const FIELD_TYPES = ["text", "email", "phone", "textarea", "dropdown", "checkbox", "radio", "file", "date", "number"];

export default function FormsPage() {
  const [data, setData] = useState<Form[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<"create" | "edit" | null>(null);
  const [selected, setSelected] = useState<Form | null>(null);
  const [form, setForm] = useState({ websiteId: "", name: "", slug: "", submitAction: "message", submitMessage: "Thank you!", redirectUrl: "" });
  const [fields, setFields] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);
  const [websites, setWebsites] = useState<any[]>([]);

  async function load() {
    setLoading(true);
    const res = await fetch(`/api/admin/forms?page=${page}&limit=20`);
    const d = await res.json();
    if (d.success) { setData(d.data.data); setTotal(d.data.pagination.total); }
    setLoading(false);
  }

  useEffect(() => {
    load();
    fetch("/api/admin/websites?limit=100").then(r => r.json()).then(d => { if (d.success) setWebsites(d.data.data); });
  }, [page]);

  function addField() {
    setFields([...fields, { label: "", name: "", type: "text", required: false, placeholder: "", order: fields.length }]);
  }

  async function handleSave() {
    setSaving(true);
    const url = selected ? `/api/admin/forms/${selected.id}` : "/api/admin/forms";
    const method = selected ? "PATCH" : "POST";
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, fields }) });
    const d = await res.json();
    setSaving(false);
    if (d.success) { setModal(null); load(); }
    else alert(d.message);
  }

  const columns: Column<Form>[] = [
    { key: "name", label: "Form", render: (r) => (
      <div>
        <div className="fw-semibold">{r.name}</div>
        <div className="text-muted" style={{ fontSize: 12 }}>{r.slug}</div>
      </div>
    )},
    { key: "website", label: "Website", render: (r) => r.website?.name },
    { key: "fields", label: "Fields", render: (r) => <span className="badge bg-blue-lt text-blue">{r.fields?.length ?? 0} fields</span> },
    { key: "_count", label: "Submissions", render: (r) => <span className="badge bg-success-lt text-success">{r._count?.submissions ?? 0}</span> },
    { key: "submitAction", label: "On Submit", render: (r) => <span className="badge bg-secondary-lt text-secondary">{r.submitAction}</span> },
    { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <div>
      <PageHeader
        title="Form Builder"
        subtitle="Create and manage website forms"
        breadcrumbs={[{ label: "Forms" }]}
        actions={
          <button className="btn btn-primary d-flex align-items-center gap-1"
            onClick={() => { setSelected(null); setForm({ websiteId: "", name: "", slug: "", submitAction: "message", submitMessage: "Thank you!", redirectUrl: "" }); setFields([]); setModal("create"); }}>
            <IconPlus size={16} /> New Form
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
                  onClick={() => { setSelected(row); setForm({ websiteId: (row as any).websiteId, name: row.name, slug: row.slug, submitAction: row.submitAction, submitMessage: "", redirectUrl: "" }); setFields(row.fields ?? []); setModal("edit"); }}>
                  <IconEdit size={14} />
                </button>
                <button className="btn btn-sm btn-ghost-danger"
                  onClick={async () => { if (confirm("Delete form?")) { await fetch(`/api/admin/forms/${row.id}`, { method: "DELETE" }); load(); } }}>
                  <IconTrash size={14} />
                </button>
              </div>
            )}
          />
        </div>
      </div>

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal === "edit" ? "Edit Form" : "New Form"} size="xl"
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
            <label className="form-label">Form Name *</label>
            <input className="form-control" value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value, slug: modal === "create" ? e.target.value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "") : form.slug })} />
          </div>
          <div className="col-4">
            <label className="form-label">Slug *</label>
            <input className="form-control" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
          </div>
          <div className="col-4">
            <label className="form-label">On Submit</label>
            <select className="form-select" value={form.submitAction} onChange={(e) => setForm({ ...form, submitAction: e.target.value })}>
              <option value="message">Show Message</option>
              <option value="redirect">Redirect</option>
              <option value="email">Send Email</option>
            </select>
          </div>
          {form.submitAction === "message" && (
            <div className="col-8">
              <label className="form-label">Success Message</label>
              <input className="form-control" value={form.submitMessage} onChange={(e) => setForm({ ...form, submitMessage: e.target.value })} />
            </div>
          )}
          {form.submitAction === "redirect" && (
            <div className="col-8">
              <label className="form-label">Redirect URL</label>
              <input className="form-control" value={form.redirectUrl} onChange={(e) => setForm({ ...form, redirectUrl: e.target.value })} />
            </div>
          )}
        </div>

        <div className="d-flex justify-content-between align-items-center mb-2">
          <h6 className="mb-0">Form Fields ({fields.length})</h6>
          <button className="btn btn-sm btn-outline-primary" onClick={addField}><IconPlus size={14} /> Add Field</button>
        </div>

        {fields.map((f, i) => (
          <div key={i} className="card mb-2">
            <div className="card-body py-2 px-3">
              <div className="row g-2 align-items-center">
                <div className="col-3">
                  <input className="form-control form-control-sm" placeholder="Label" value={f.label}
                    onChange={(e) => { const arr = [...fields]; arr[i] = { ...arr[i], label: e.target.value, name: e.target.value.toLowerCase().replace(/\s+/g, "_") }; setFields(arr); }} />
                </div>
                <div className="col-2">
                  <input className="form-control form-control-sm" placeholder="Name" value={f.name}
                    onChange={(e) => { const arr = [...fields]; arr[i] = { ...arr[i], name: e.target.value }; setFields(arr); }} />
                </div>
                <div className="col-2">
                  <select className="form-select form-select-sm" value={f.type}
                    onChange={(e) => { const arr = [...fields]; arr[i] = { ...arr[i], type: e.target.value }; setFields(arr); }}>
                    {FIELD_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="col-3">
                  <input className="form-control form-control-sm" placeholder="Placeholder" value={f.placeholder ?? ""}
                    onChange={(e) => { const arr = [...fields]; arr[i] = { ...arr[i], placeholder: e.target.value }; setFields(arr); }} />
                </div>
                <div className="col-2 d-flex align-items-center gap-1">
                  <label className="form-check mb-0">
                    <input className="form-check-input" type="checkbox" checked={f.required}
                      onChange={(e) => { const arr = [...fields]; arr[i] = { ...arr[i], required: e.target.checked }; setFields(arr); }} />
                    <span className="form-check-label" style={{ fontSize: 12 }}>Req</span>
                  </label>
                  <button className="btn btn-sm btn-ghost-danger p-1" onClick={() => setFields(fields.filter((_, j) => j !== i))}>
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
