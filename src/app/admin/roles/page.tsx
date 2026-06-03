"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/ui/PageHeader";
import DataTable, { Column } from "@/components/ui/DataTable";
import Modal from "@/components/ui/Modal";
import { IconPlus, IconEdit, IconTrash, IconShieldLock } from "@tabler/icons-react";
import { MODULES } from "@/lib/permissions";

interface Role {
  id: string;
  name: string;
  slug: string;
  description: string;
  isSystem: boolean;
  permissions: Record<string, string[]>;
  createdAt: string;
  _count: { users: number };
}

const ACTIONS = ["view", "create", "edit", "delete", "publish", "export", "assign"];

export default function RolesPage() {
  const [data, setData] = useState<Role[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<"create" | "edit" | null>(null);
  const [selected, setSelected] = useState<Role | null>(null);
  const [form, setForm] = useState({ name: "", slug: "", description: "" });
  const [permissions, setPermissions] = useState<Record<string, string[]>>({});
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    const res = await fetch(`/api/admin/roles?page=${page}&limit=20`);
    const d = await res.json();
    if (d.success) { setData(d.data.data); setTotal(d.data.pagination.total); }
    setLoading(false);
  }

  useEffect(() => { load(); }, [page]);

  function togglePerm(module: string, action: string) {
    const current = permissions[module] ?? [];
    const next = current.includes(action) ? current.filter((a) => a !== action) : [...current, action];
    setPermissions({ ...permissions, [module]: next });
  }

  async function handleSave() {
    setSaving(true);
    const url = selected ? `/api/admin/roles/${selected.id}` : "/api/admin/roles";
    const method = selected ? "PATCH" : "POST";
    const res = await fetch(url, {
      method, headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, permissions }),
    });
    const d = await res.json();
    setSaving(false);
    if (d.success) { setModal(null); load(); }
    else alert(d.message);
  }

  const columns: Column<Role>[] = [
    { key: "name", label: "Role", render: (r) => (
      <div className="d-flex align-items-center gap-2">
        <IconShieldLock size={16} className="text-primary" />
        <div>
          <div className="fw-semibold">{r.name}</div>
          <div className="text-muted" style={{ fontSize: 12 }}>{r.slug}</div>
        </div>
      </div>
    )},
    { key: "description", label: "Description", render: (r) => r.description || <span className="text-muted">—</span> },
    { key: "_count", label: "Users", render: (r) => <span className="badge bg-blue-lt text-blue">{r._count?.users ?? 0}</span> },
    { key: "isSystem", label: "Type", render: (r) => r.isSystem ? <span className="badge bg-warning-lt text-warning">System</span> : <span className="badge bg-secondary-lt text-secondary">Custom</span> },
    { key: "createdAt", label: "Created", render: (r) => new Date(r.createdAt).toLocaleDateString() },
  ];

  return (
    <div>
      <PageHeader
        title="Roles & Permissions"
        subtitle="Define roles and control access"
        breadcrumbs={[{ label: "Roles" }]}
        actions={
          <button className="btn btn-primary d-flex align-items-center gap-1"
            onClick={() => { setSelected(null); setForm({ name: "", slug: "", description: "" }); setPermissions({}); setModal("create"); }}>
            <IconPlus size={16} /> New Role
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
            actions={(row) => (
              <div className="d-flex gap-1 justify-content-end">
                <button className="btn btn-sm btn-ghost-primary" disabled={row.isSystem}
                  onClick={() => { setSelected(row); setForm({ name: row.name, slug: row.slug, description: row.description ?? "" }); setPermissions(row.permissions ?? {}); setModal("edit"); }}>
                  <IconEdit size={14} />
                </button>
                <button className="btn btn-sm btn-ghost-danger" disabled={row.isSystem}
                  onClick={async () => { if (confirm("Delete role?")) { await fetch(`/api/admin/roles/${row.id}`, { method: "DELETE" }); load(); } }}>
                  <IconTrash size={14} />
                </button>
              </div>
            )}
          />
        </div>
      </div>

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal === "edit" ? "Edit Role" : "New Role"} size="xl"
        footer={
          <>
            <button className="btn btn-ghost-secondary" onClick={() => setModal(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving && <span className="spinner-border spinner-border-sm me-1" />}
              {modal === "edit" ? "Save Changes" : "Create Role"}
            </button>
          </>
        }
      >
        <div className="row g-3 mb-4">
          <div className="col-4">
            <label className="form-label">Role Name *</label>
            <input className="form-control" value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value, slug: modal === "create" ? e.target.value.toLowerCase().replace(/\s+/g, "-") : form.slug })} />
          </div>
          <div className="col-4">
            <label className="form-label">Slug *</label>
            <input className="form-control" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
          </div>
          <div className="col-4">
            <label className="form-label">Description</label>
            <input className="form-control" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
        </div>

        <h6 className="mb-3">Permissions Matrix</h6>
        <div className="table-responsive">
          <table className="table table-sm table-bordered">
            <thead>
              <tr>
                <th>Module</th>
                {ACTIONS.map((a) => <th key={a} className="text-center" style={{ textTransform: "capitalize", fontSize: 12 }}>{a}</th>)}
              </tr>
            </thead>
            <tbody>
              {MODULES.map((mod) => (
                <tr key={mod}>
                  <td style={{ textTransform: "capitalize", fontSize: 13 }}>{mod.replace(/-/g, " ")}</td>
                  {ACTIONS.map((action) => (
                    <td key={action} className="text-center">
                      <input type="checkbox"
                        checked={(permissions[mod] ?? []).includes(action) || (permissions[mod] ?? []).includes("*")}
                        onChange={() => togglePerm(mod, action)}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Modal>
    </div>
  );
}
