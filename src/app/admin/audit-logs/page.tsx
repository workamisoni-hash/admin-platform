"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/ui/PageHeader";
import DataTable, { Column } from "@/components/ui/DataTable";
import { IconActivity } from "@tabler/icons-react";

interface AuditLog {
  id: string;
  action: string;
  module: string;
  entityType: string;
  entityId: string;
  ip: string;
  createdAt: string;
  user: { name: string; email: string } | null;
}

const MODULES_FILTER = ["websites", "pages", "forms", "crm", "users", "roles", "domains", "media", "seo", "hr", "settings"];

export default function AuditLogsPage() {
  const [data, setData] = useState<AuditLog[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [moduleFilter, setModuleFilter] = useState("");

  async function load(p = page, m = moduleFilter) {
    setLoading(true);
    const params = new URLSearchParams({ page: String(p), limit: "30", ...(m ? { module: m } : {}) });
    const res = await fetch(`/api/admin/audit-logs?${params}`);
    const d = await res.json();
    if (d.success) { setData(d.data.data); setTotal(d.data.pagination.total); }
    setLoading(false);
  }

  useEffect(() => { load(); }, [page]);

  const ACTION_COLORS: Record<string, string> = { created: "success", updated: "warning", deleted: "danger", published: "primary" };

  const columns: Column<AuditLog>[] = [
    { key: "user", label: "User", render: (r) => (
      <div>
        <div className="fw-semibold" style={{ fontSize: 13 }}>{r.user?.name ?? "System"}</div>
        <div className="text-muted" style={{ fontSize: 11 }}>{r.user?.email}</div>
      </div>
    )},
    { key: "action", label: "Action", render: (r) => (
      <span className={`badge bg-${ACTION_COLORS[r.action] ?? "secondary"}-lt text-${ACTION_COLORS[r.action] ?? "secondary"}`}>
        {r.action}
      </span>
    )},
    { key: "module", label: "Module", render: (r) => <span className="badge bg-blue-lt text-blue">{r.module}</span> },
    { key: "entityType", label: "Entity", render: (r) => (
      <div>
        <div style={{ fontSize: 13 }}>{r.entityType}</div>
        <div className="text-muted" style={{ fontSize: 11 }}>{r.entityId?.slice(0, 8)}...</div>
      </div>
    )},
    { key: "ip", label: "IP", render: (r) => <code style={{ fontSize: 11 }}>{r.ip ?? "—"}</code> },
    { key: "createdAt", label: "Time", render: (r) => (
      <div style={{ fontSize: 12 }}>{new Date(r.createdAt).toLocaleString()}</div>
    )},
  ];

  return (
    <div>
      <PageHeader
        title="Audit Logs"
        subtitle="Complete audit trail of all admin actions"
        breadcrumbs={[{ label: "Audit Logs" }]}
      />

      <div className="card">
        <div className="card-body">
          <DataTable
            columns={columns}
            data={data}
            total={total}
            page={page}
            limit={30}
            loading={loading}
            onPageChange={setPage}
            filters={
              <select className="form-select form-select-sm" style={{ width: 160 }}
                value={moduleFilter}
                onChange={(e) => { setModuleFilter(e.target.value); setPage(1); load(1, e.target.value); }}>
                <option value="">All Modules</option>
                {MODULES_FILTER.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            }
          />
        </div>
      </div>
    </div>
  );
}
