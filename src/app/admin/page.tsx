"use client";

import { useEffect, useState } from "react";
import KpiCard from "@/components/ui/KpiCard";
import PageHeader from "@/components/ui/PageHeader";
import StatusBadge from "@/components/ui/StatusBadge";
import {
  IconWorld, IconGlobe, IconClipboardList, IconForms,
  IconUsers, IconActivity,
} from "@tabler/icons-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, BarChart, Bar,
} from "recharts";

const MOCK_CHART = [
  { name: "Mon", visits: 120, leads: 8 },
  { name: "Tue", visits: 180, leads: 12 },
  { name: "Wed", visits: 150, leads: 9 },
  { name: "Thu", visits: 220, leads: 18 },
  { name: "Fri", visits: 190, leads: 14 },
  { name: "Sat", visits: 90, leads: 5 },
  { name: "Sun", visits: 70, leads: 3 },
];

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/dashboard")
      .then(async (r) => {
        const text = await r.text();
        if (!text) return { success: false };
        try { return JSON.parse(text); } catch { return { success: false }; }
      })
      .then((d) => { if (d.success) setData(d.data); })
      .finally(() => setLoading(false));
  }, []);

  const kpis = data?.kpis ?? {};

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="Welcome back — here's what's happening across your platform"
      />

      {/* KPI Cards */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-4 col-xl-2">
          <KpiCard title="Websites" value={loading ? "—" : kpis.totalWebsites ?? 0} icon={IconWorld} color="primary" />
        </div>
        <div className="col-6 col-md-4 col-xl-2">
          <KpiCard title="Active Domains" value={loading ? "—" : kpis.activeDomains ?? 0} icon={IconGlobe} color="success" />
        </div>
        <div className="col-6 col-md-4 col-xl-2">
          <KpiCard title="Total Leads" value={loading ? "—" : kpis.totalLeads ?? 0} icon={IconClipboardList} color="warning" />
        </div>
        <div className="col-6 col-md-4 col-xl-2">
          <KpiCard title="Form Submissions" value={loading ? "—" : kpis.totalSubmissions ?? 0} icon={IconForms} color="info" />
        </div>
        <div className="col-6 col-md-4 col-xl-2">
          <KpiCard title="Users" value={loading ? "—" : kpis.totalUsers ?? 0} icon={IconUsers} color="purple" />
        </div>
        <div className="col-6 col-md-4 col-xl-2">
          <KpiCard title="Activity Logs" value="Live" icon={IconActivity} color="danger" />
        </div>
      </div>

      <div className="row g-3 mb-4">
        {/* Traffic Chart */}
        <div className="col-12 col-xl-8">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Weekly Traffic & Leads</h3>
            </div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={MOCK_CHART}>
                  <defs>
                    <linearGradient id="visits" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#206bc4" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#206bc4" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="leads" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2fb344" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#2fb344" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="visits" stroke="#206bc4" fill="url(#visits)" name="Visits" />
                  <Area type="monotone" dataKey="leads" stroke="#2fb344" fill="url(#leads)" name="Leads" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Top Pages */}
        <div className="col-12 col-xl-4">
          <div className="card h-100">
            <div className="card-header">
              <h3 className="card-title">Top Pages</h3>
            </div>
            <div className="card-body p-0">
              {(data?.topPages ?? []).length === 0 ? (
                <div className="text-center text-muted py-4">No data yet</div>
              ) : (
                <div className="list-group list-group-flush">
                  {(data?.topPages ?? []).map((p: any, i: number) => (
                    <div key={i} className="list-group-item d-flex justify-content-between align-items-center">
                      <span style={{ fontSize: 13 }}>{p.page ?? "/"}</span>
                      <span className="badge bg-primary-lt text-primary">{p._count?.page}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="row g-3">
        {/* Recent Leads */}
        <div className="col-12 col-xl-6">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h3 className="card-title mb-0">Recent Leads</h3>
              <a href="/admin/crm" className="btn btn-sm btn-ghost-primary">View all</a>
            </div>
            <div className="table-responsive">
              <table className="table table-vcenter card-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Website</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {(data?.recentLeads ?? []).length === 0 ? (
                    <tr><td colSpan={4} className="text-center text-muted py-3">No leads yet</td></tr>
                  ) : (
                    (data?.recentLeads ?? []).map((lead: any) => (
                      <tr key={lead.id}>
                        <td className="fw-semibold">{lead.name}</td>
                        <td className="text-muted">{lead.website?.name}</td>
                        <td><StatusBadge status={lead.status} /></td>
                        <td className="text-muted" style={{ fontSize: 12 }}>
                          {new Date(lead.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Activity Timeline */}
        <div className="col-12 col-xl-6">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h3 className="card-title mb-0">Recent Activity</h3>
              <a href="/admin/audit-logs" className="btn btn-sm btn-ghost-primary">View all</a>
            </div>
            <div className="card-body">
              {(data?.recentActivity ?? []).length === 0 ? (
                <div className="text-center text-muted py-3">No activity yet</div>
              ) : (
                <div className="timeline">
                  {(data?.recentActivity ?? []).map((log: any) => (
                    <div key={log.id} className="timeline-event">
                      <div className="timeline-event-icon bg-primary-lt">
                        <IconActivity size={14} className="text-primary" />
                      </div>
                      <div className="card timeline-event-card">
                        <div className="card-body py-2 px-3">
                          <div style={{ fontSize: 13 }}>
                            <span className="fw-semibold">{log.user?.name ?? "System"}</span>
                            {" "}{log.action}
                          </div>
                          <div className="text-muted" style={{ fontSize: 11 }}>
                            {new Date(log.createdAt).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
