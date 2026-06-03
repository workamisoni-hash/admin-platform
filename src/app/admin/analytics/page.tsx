"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/ui/PageHeader";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const COLORS = ["#206bc4", "#2fb344", "#f76707", "#ae3ec9", "#d63939", "#0ca678"];

export default function AnalyticsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState("7");
  const [websiteId, setWebsiteId] = useState("");
  const [websites, setWebsites] = useState<any[]>([]);

  async function load() {
    setLoading(true);
    const params = new URLSearchParams({ days, ...(websiteId ? { websiteId } : {}) });
    const res = await fetch(`/api/admin/analytics?${params}`);
    const d = await res.json();
    if (d.success) setData(d.data);
    setLoading(false);
  }

  useEffect(() => {
    load();
    fetch("/api/admin/websites?limit=100").then(r => r.json()).then(d => { if (d.success) setWebsites(d.data.data); });
  }, [days, websiteId]);

  return (
    <div>
      <PageHeader
        title="Analytics & Intelligence"
        subtitle="Track visitors, traffic, and conversions"
        breadcrumbs={[{ label: "Analytics" }]}
        actions={
          <div className="d-flex gap-2">
            <select className="form-select form-select-sm" style={{ width: 180 }} value={websiteId} onChange={(e) => setWebsiteId(e.target.value)}>
              <option value="">All Websites</option>
              {websites.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
            <select className="form-select form-select-sm" style={{ width: 120 }} value={days} onChange={(e) => setDays(e.target.value)}>
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
            </select>
          </div>
        }
      />

      {/* KPI */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <div className="card text-center">
            <div className="card-body">
              <div className="h2 mb-0">{loading ? "—" : data?.visitors ?? 0}</div>
              <div className="text-muted">Total Visitors</div>
            </div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card text-center">
            <div className="card-body">
              <div className="h2 mb-0">{loading ? "—" : data?.topCountries?.length ?? 0}</div>
              <div className="text-muted">Countries</div>
            </div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card text-center">
            <div className="card-body">
              <div className="h2 mb-0">{loading ? "—" : data?.topPages?.length ?? 0}</div>
              <div className="text-muted">Pages Tracked</div>
            </div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card text-center">
            <div className="card-body">
              <div className="h2 mb-0">{loading ? "—" : data?.devices?.length ?? 0}</div>
              <div className="text-muted">Device Types</div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-3 mb-4">
        {/* Top Countries */}
        <div className="col-12 col-md-6">
          <div className="card">
            <div className="card-header"><h3 className="card-title">Top Countries</h3></div>
            <div className="card-body">
              {(data?.topCountries ?? []).length === 0 ? (
                <div className="text-center text-muted py-3">No data yet</div>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={(data?.topCountries ?? []).map((c: any) => ({ name: c.country ?? "Unknown", count: c._count?.country }))}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#206bc4" />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        {/* Devices */}
        <div className="col-12 col-md-6">
          <div className="card">
            <div className="card-header"><h3 className="card-title">Devices</h3></div>
            <div className="card-body d-flex align-items-center justify-content-center">
              {(data?.devices ?? []).length === 0 ? (
                <div className="text-center text-muted py-3">No data yet</div>
              ) : (
                <PieChart width={220} height={220}>
                  <Pie data={(data?.devices ?? []).map((d: any) => ({ name: d.device ?? "Unknown", value: d._count?.device }))}
                    cx={110} cy={110} outerRadius={80} dataKey="value" label={({ name }) => name}>
                    {(data?.devices ?? []).map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="row g-3">
        {/* Top Pages */}
        <div className="col-12 col-md-6">
          <div className="card">
            <div className="card-header"><h3 className="card-title">Top Pages</h3></div>
            <div className="card-body p-0">
              <table className="table table-vcenter card-table">
                <thead><tr><th>Page</th><th className="text-end">Views</th></tr></thead>
                <tbody>
                  {(data?.topPages ?? []).length === 0 ? (
                    <tr><td colSpan={2} className="text-center text-muted py-3">No data yet</td></tr>
                  ) : (
                    (data?.topPages ?? []).map((p: any, i: number) => (
                      <tr key={i}>
                        <td style={{ fontSize: 13 }}>{p.page ?? "/"}</td>
                        <td className="text-end"><span className="badge bg-primary-lt text-primary">{p._count?.page}</span></td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Top Cities */}
        <div className="col-12 col-md-6">
          <div className="card">
            <div className="card-header"><h3 className="card-title">Top Cities</h3></div>
            <div className="card-body p-0">
              <table className="table table-vcenter card-table">
                <thead><tr><th>City</th><th className="text-end">Visitors</th></tr></thead>
                <tbody>
                  {(data?.topCities ?? []).length === 0 ? (
                    <tr><td colSpan={2} className="text-center text-muted py-3">No data yet</td></tr>
                  ) : (
                    (data?.topCities ?? []).map((c: any, i: number) => (
                      <tr key={i}>
                        <td style={{ fontSize: 13 }}>{c.city ?? "Unknown"}</td>
                        <td className="text-end"><span className="badge bg-success-lt text-success">{c._count?.city}</span></td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
