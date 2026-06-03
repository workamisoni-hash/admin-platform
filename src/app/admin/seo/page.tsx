"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/ui/PageHeader";
import { IconDeviceFloppy } from "@tabler/icons-react";

export default function SEOPage() {
  const [websiteId, setWebsiteId] = useState("");
  const [websites, setWebsites] = useState<any[]>([]);
  const [form, setForm] = useState({ metaTitle: "", metaDesc: "", ogImage: "", canonical: "", robots: "index, follow", sitemapEnabled: true });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/admin/websites?limit=100").then(r => r.json()).then(d => { if (d.success) setWebsites(d.data.data); });
  }, []);

  useEffect(() => {
    if (!websiteId) return;
    fetch(`/api/admin/seo?websiteId=${websiteId}`).then(r => r.json()).then(d => {
      if (d.success && d.data) {
        setForm({ metaTitle: d.data.metaTitle ?? "", metaDesc: d.data.metaDesc ?? "", ogImage: d.data.ogImage ?? "", canonical: d.data.canonical ?? "", robots: d.data.robots ?? "index, follow", sitemapEnabled: d.data.sitemapEnabled ?? true });
      }
    });
  }, [websiteId]);

  async function handleSave() {
    if (!websiteId) return alert("Select a website first");
    setSaving(true);
    const res = await fetch("/api/admin/seo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, websiteId }) });
    const d = await res.json();
    setSaving(false);
    if (d.success) { setSaved(true); setTimeout(() => setSaved(false), 2000); }
    else alert(d.message);
  }

  return (
    <div>
      <PageHeader
        title="SEO Management"
        subtitle="Manage meta tags, sitemaps, and SEO settings"
        breadcrumbs={[{ label: "SEO" }]}
        actions={
          <button className="btn btn-primary d-flex align-items-center gap-1" onClick={handleSave} disabled={saving}>
            {saving ? <span className="spinner-border spinner-border-sm me-1" /> : <IconDeviceFloppy size={16} />}
            {saved ? "Saved!" : "Save SEO Settings"}
          </button>
        }
      />

      <div className="row g-3">
        <div className="col-12">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Website SEO Settings</h3>
              <div className="card-options">
                <select className="form-select form-select-sm" style={{ width: 200 }} value={websiteId} onChange={(e) => setWebsiteId(e.target.value)}>
                  <option value="">Select website</option>
                  {websites.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
                </select>
              </div>
            </div>
            <div className="card-body">
              <div className="row g-3">
                <div className="col-12">
                  <label className="form-label">Meta Title</label>
                  <input className="form-control" value={form.metaTitle} onChange={(e) => setForm({ ...form, metaTitle: e.target.value })} placeholder="Page title for search engines" />
                  <div className="form-hint">{form.metaTitle.length}/60 characters recommended</div>
                </div>
                <div className="col-12">
                  <label className="form-label">Meta Description</label>
                  <textarea className="form-control" rows={3} value={form.metaDesc} onChange={(e) => setForm({ ...form, metaDesc: e.target.value })} placeholder="Brief description for search results" />
                  <div className="form-hint">{form.metaDesc.length}/160 characters recommended</div>
                </div>
                <div className="col-6">
                  <label className="form-label">OG Image URL</label>
                  <input className="form-control" value={form.ogImage} onChange={(e) => setForm({ ...form, ogImage: e.target.value })} placeholder="https://..." />
                </div>
                <div className="col-6">
                  <label className="form-label">Canonical URL</label>
                  <input className="form-control" value={form.canonical} onChange={(e) => setForm({ ...form, canonical: e.target.value })} placeholder="https://..." />
                </div>
                <div className="col-6">
                  <label className="form-label">Robots</label>
                  <select className="form-select" value={form.robots} onChange={(e) => setForm({ ...form, robots: e.target.value })}>
                    <option value="index, follow">index, follow</option>
                    <option value="noindex, follow">noindex, follow</option>
                    <option value="index, nofollow">index, nofollow</option>
                    <option value="noindex, nofollow">noindex, nofollow</option>
                  </select>
                </div>
                <div className="col-6">
                  <label className="form-label">Sitemap</label>
                  <label className="form-check form-switch mt-2">
                    <input className="form-check-input" type="checkbox" checked={form.sitemapEnabled} onChange={(e) => setForm({ ...form, sitemapEnabled: e.target.checked })} />
                    <span className="form-check-label">Enable XML Sitemap</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Preview */}
        {(form.metaTitle || form.metaDesc) && (
          <div className="col-12">
            <div className="card">
              <div className="card-header"><h3 className="card-title">Search Preview</h3></div>
              <div className="card-body">
                <div style={{ maxWidth: 600, border: "1px solid #e0e0e0", borderRadius: 8, padding: 16 }}>
                  <div style={{ color: "#1a0dab", fontSize: 18, marginBottom: 4 }}>{form.metaTitle || "Page Title"}</div>
                  <div style={{ color: "#006621", fontSize: 13, marginBottom: 4 }}>{form.canonical || "https://yourwebsite.com"}</div>
                  <div style={{ color: "#545454", fontSize: 13 }}>{form.metaDesc || "Meta description will appear here..."}</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
