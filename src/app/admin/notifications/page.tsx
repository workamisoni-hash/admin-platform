"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/ui/PageHeader";
import { IconBell, IconCheck, IconCheckbox } from "@tabler/icons-react";

export default function NotificationsPage() {
  const [data, setData] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const res = await fetch(`/api/admin/notifications?page=${page}&limit=30`);
    const d = await res.json();
    if (d.success) { setData(d.data.data); setTotal(d.data.pagination.total); }
    setLoading(false);
  }

  useEffect(() => { load(); }, [page]);

  async function markAllRead() {
    await fetch("/api/admin/notifications", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ markAllRead: true }) });
    load();
  }

  async function markRead(id: string) {
    await fetch("/api/admin/notifications", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    load();
  }

  const TYPE_COLORS: Record<string, string> = { info: "primary", success: "success", warning: "warning", error: "danger" };

  return (
    <div>
      <PageHeader
        title="Notification Center"
        subtitle="All platform notifications"
        breadcrumbs={[{ label: "Notifications" }]}
        actions={
          <button className="btn btn-ghost-secondary d-flex align-items-center gap-1" onClick={markAllRead}>
            <IconCheckbox size={16} /> Mark all read
          </button>
        }
      />

      <div className="card">
        <div className="card-body p-0">
          {loading ? (
            <div className="text-center py-4"><span className="spinner-border spinner-border-sm me-2" />Loading...</div>
          ) : data.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <IconBell size={40} className="mb-2 opacity-50" />
              <div>No notifications</div>
            </div>
          ) : (
            <div className="list-group list-group-flush">
              {data.map((n) => (
                <div key={n.id} className={`list-group-item d-flex align-items-start gap-3 py-3 ${!n.read ? "bg-blue-lt" : ""}`}>
                  <div className={`mt-1 p-1 rounded bg-${TYPE_COLORS[n.type] ?? "primary"}-lt`}>
                    <IconBell size={16} className={`text-${TYPE_COLORS[n.type] ?? "primary"}`} />
                  </div>
                  <div className="flex-fill">
                    <div className="fw-semibold" style={{ fontSize: 14 }}>{n.title}</div>
                    <div className="text-muted" style={{ fontSize: 13 }}>{n.message}</div>
                    <div className="text-muted mt-1" style={{ fontSize: 11 }}>{new Date(n.createdAt).toLocaleString()}</div>
                  </div>
                  {!n.read && (
                    <button className="btn btn-sm btn-ghost-success" onClick={() => markRead(n.id)} title="Mark read">
                      <IconCheck size={14} />
                    </button>
                  )}
                  <span className={`badge bg-${TYPE_COLORS[n.type] ?? "primary"}-lt text-${TYPE_COLORS[n.type] ?? "primary"}`}>{n.channel}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        {total > 30 && (
          <div className="card-footer d-flex justify-content-between align-items-center">
            <span className="text-muted" style={{ fontSize: 13 }}>Showing {Math.min(page * 30, total)} of {total}</span>
            <div className="d-flex gap-2">
              <button className="btn btn-sm btn-ghost-secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
              <button className="btn btn-sm btn-ghost-secondary" disabled={page * 30 >= total} onClick={() => setPage(page + 1)}>Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
