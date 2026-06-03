"use client";

import { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import PageHeader from "@/components/ui/PageHeader";
import { IconDeviceFloppy, IconUpload, IconExternalLink, IconPalette } from "@tabler/icons-react";

const FONTS = ["Inter", "Roboto", "Open Sans", "Lato", "Poppins", "Montserrat", "Raleway", "Nunito", "Playfair Display", "Merriweather"];

export default function BrandingPage() {
  const { id: websiteId } = useParams<{ id: string }>();
  const [website, setWebsite] = useState<any>(null);
  const [form, setForm] = useState({
    logoUrl: "", logoAlt: "", faviconUrl: "", darkLogoUrl: "",
    primaryColor: "#206bc4", secondaryColor: "#656d77", accentColor: "#2fb344",
    fontHeading: "Inter", fontBody: "Inter",
    headerBg: "#ffffff", footerBg: "#1e293b", footerText: "", footerCopyright: "",
    socialLinks: { facebook: "", instagram: "", twitter: "", linkedin: "", youtube: "" },
    customCss: "", customJs: "",
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const logoRef = useRef<HTMLInputElement>(null);
  const faviconRef = useRef<HTMLInputElement>(null);
  const darkLogoRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch(`/api/admin/websites/${websiteId}`).then(r => r.json()).then(d => { if (d.success) setWebsite(d.data); });
    fetch(`/api/admin/branding?websiteId=${websiteId}`).then(r => r.json()).then(d => {
      if (d.success && d.data) {
        const b = d.data;
        setForm({
          logoUrl: b.logoUrl ?? "", logoAlt: b.logoAlt ?? "", faviconUrl: b.faviconUrl ?? "",
          darkLogoUrl: b.darkLogoUrl ?? "", primaryColor: b.primaryColor ?? "#206bc4",
          secondaryColor: b.secondaryColor ?? "#656d77", accentColor: b.accentColor ?? "#2fb344",
          fontHeading: b.fontHeading ?? "Inter", fontBody: b.fontBody ?? "Inter",
          headerBg: b.headerBg ?? "#ffffff", footerBg: b.footerBg ?? "#1e293b",
          footerText: b.footerText ?? "", footerCopyright: b.footerCopyright ?? "",
          socialLinks: b.socialLinks ?? { facebook: "", instagram: "", twitter: "", linkedin: "", youtube: "" },
          customCss: b.customCss ?? "", customJs: b.customJs ?? "",
        });
      }
    });
  }, [websiteId]);

  async function uploadFile(file: File, field: string) {
    setUploading(field);
    const fd = new FormData();
    fd.append("files", file);
    fd.append("websiteId", websiteId);
    fd.append("folder", "branding");
    const res = await fetch("/api/admin/media", { method: "POST", body: fd });
    const d = await res.json();
    setUploading(null);
    if (d.success && d.data?.[0]) {
      setForm((prev) => ({ ...prev, [field]: d.data[0].url }));
    }
  }

  async function handleSave() {
    setSaving(true);
    const res = await fetch("/api/admin/branding", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ websiteId, ...form }),
    });
    const d = await res.json();
    setSaving(false);
    if (d.success) { setSaved(true); setTimeout(() => setSaved(false), 2000); }
    else alert(d.message);
  }

  function set(key: string, value: any) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function setSocial(key: string, value: string) {
    setForm((prev) => ({ ...prev, socialLinks: { ...(prev.socialLinks as any), [key]: value } }));
  }

  return (
    <div>
      <PageHeader
        title={`Branding — ${website?.name ?? "..."}`}
        subtitle="Manage logo, favicon, colors, fonts, and footer"
        breadcrumbs={[{ label: "Websites", href: "/admin/websites" }, { label: "Branding" }]}
        actions={
          <div className="d-flex gap-2">
            {website?.slug && (
              <a href={`/site/${website.slug}`} target="_blank" rel="noreferrer" className="btn btn-ghost-secondary d-flex align-items-center gap-1">
                <IconExternalLink size={16} /> Preview
              </a>
            )}
            <button className="btn btn-primary d-flex align-items-center gap-1" onClick={handleSave} disabled={saving}>
              {saving ? <span className="spinner-border spinner-border-sm me-1" /> : <IconDeviceFloppy size={16} />}
              {saved ? "Saved!" : "Save Branding"}
            </button>
          </div>
        }
      />

      <div className="row g-3">
        {/* Logo & Favicon */}
        <div className="col-12 col-lg-6">
          <div className="card">
            <div className="card-header"><h3 className="card-title">Logo & Favicon</h3></div>
            <div className="card-body">
              <input ref={logoRef} type="file" accept="image/*" className="d-none" onChange={(e) => e.target.files?.[0] && uploadFile(e.target.files[0], "logoUrl")} />
              <input ref={faviconRef} type="file" accept="image/*,.ico" className="d-none" onChange={(e) => e.target.files?.[0] && uploadFile(e.target.files[0], "faviconUrl")} />
              <input ref={darkLogoRef} type="file" accept="image/*" className="d-none" onChange={(e) => e.target.files?.[0] && uploadFile(e.target.files[0], "darkLogoUrl")} />

              {/* Logo */}
              <div className="mb-4">
                <label className="form-label fw-semibold">Logo (Light)</label>
                <div className="d-flex align-items-center gap-3">
                  <div className="border rounded p-2 d-flex align-items-center justify-content-center" style={{ width: 140, height: 60, background: "#f8f9fa" }}>
                    {form.logoUrl
                      ? <img src={form.logoUrl} alt="Logo" style={{ maxHeight: 50, maxWidth: 130, objectFit: "contain" }} />
                      : <span className="text-muted small">No logo</span>}
                  </div>
                  <div>
                    <button className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1 mb-1" onClick={() => logoRef.current?.click()} disabled={uploading === "logoUrl"}>
                      {uploading === "logoUrl" ? <span className="spinner-border spinner-border-sm" /> : <IconUpload size={14} />} Upload
                    </button>
                    <input className="form-control form-control-sm" placeholder="Or paste URL" value={form.logoUrl} onChange={(e) => set("logoUrl", e.target.value)} />
                  </div>
                </div>
                <div className="mt-2">
                  <label className="form-label small">Logo Alt Text</label>
                  <input className="form-control form-control-sm" value={form.logoAlt} onChange={(e) => set("logoAlt", e.target.value)} placeholder="Company name" />
                </div>
              </div>

              {/* Dark Logo */}
              <div className="mb-4">
                <label className="form-label fw-semibold">Logo (Dark / Footer)</label>
                <div className="d-flex align-items-center gap-3">
                  <div className="border rounded p-2 d-flex align-items-center justify-content-center" style={{ width: 140, height: 60, background: "#1e293b" }}>
                    {form.darkLogoUrl
                      ? <img src={form.darkLogoUrl} alt="Dark Logo" style={{ maxHeight: 50, maxWidth: 130, objectFit: "contain" }} />
                      : <span className="text-muted small" style={{ color: "#94a3b8" }}>No dark logo</span>}
                  </div>
                  <div>
                    <button className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1 mb-1" onClick={() => darkLogoRef.current?.click()} disabled={uploading === "darkLogoUrl"}>
                      {uploading === "darkLogoUrl" ? <span className="spinner-border spinner-border-sm" /> : <IconUpload size={14} />} Upload
                    </button>
                    <input className="form-control form-control-sm" placeholder="Or paste URL" value={form.darkLogoUrl} onChange={(e) => set("darkLogoUrl", e.target.value)} />
                  </div>
                </div>
              </div>

              {/* Favicon */}
              <div>
                <label className="form-label fw-semibold">Favicon</label>
                <div className="d-flex align-items-center gap-3">
                  <div className="border rounded p-2 d-flex align-items-center justify-content-center" style={{ width: 60, height: 60, background: "#f8f9fa" }}>
                    {form.faviconUrl
                      ? <img src={form.faviconUrl} alt="Favicon" style={{ width: 32, height: 32, objectFit: "contain" }} />
                      : <span className="text-muted" style={{ fontSize: 24 }}>🌐</span>}
                  </div>
                  <div>
                    <button className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1 mb-1" onClick={() => faviconRef.current?.click()} disabled={uploading === "faviconUrl"}>
                      {uploading === "faviconUrl" ? <span className="spinner-border spinner-border-sm" /> : <IconUpload size={14} />} Upload
                    </button>
                    <input className="form-control form-control-sm" placeholder="Or paste URL (.ico, .png)" value={form.faviconUrl} onChange={(e) => set("faviconUrl", e.target.value)} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Colors */}
        <div className="col-12 col-lg-6">
          <div className="card">
            <div className="card-header"><h3 className="card-title d-flex align-items-center gap-2"><IconPalette size={16} /> Colors & Fonts</h3></div>
            <div className="card-body">
              <div className="row g-3 mb-3">
                {[
                  { key: "primaryColor", label: "Primary Color" },
                  { key: "secondaryColor", label: "Secondary Color" },
                  { key: "accentColor", label: "Accent Color" },
                  { key: "headerBg", label: "Header Background" },
                  { key: "footerBg", label: "Footer Background" },
                ].map(({ key, label }) => (
                  <div key={key} className="col-6">
                    <label className="form-label small fw-semibold">{label}</label>
                    <div className="d-flex gap-2 align-items-center">
                      <input type="color" className="form-control form-control-color" style={{ width: 44, height: 36 }}
                        value={(form as any)[key] ?? "#000000"}
                        onChange={(e) => set(key, e.target.value)} />
                      <input className="form-control form-control-sm" value={(form as any)[key] ?? ""}
                        onChange={(e) => set(key, e.target.value)} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="row g-3">
                <div className="col-6">
                  <label className="form-label small fw-semibold">Heading Font</label>
                  <select className="form-select form-select-sm" value={form.fontHeading} onChange={(e) => set("fontHeading", e.target.value)}>
                    {FONTS.map((f) => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
                <div className="col-6">
                  <label className="form-label small fw-semibold">Body Font</label>
                  <select className="form-select form-select-sm" value={form.fontBody} onChange={(e) => set("fontBody", e.target.value)}>
                    {FONTS.map((f) => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
              </div>

              {/* Live preview */}
              <div className="mt-3 p-3 rounded border" style={{ background: "#f8f9fa" }}>
                <div className="small text-muted mb-2">Color Preview</div>
                <div className="d-flex gap-2 flex-wrap">
                  {[form.primaryColor, form.secondaryColor, form.accentColor, form.headerBg, form.footerBg].map((c, i) => (
                    <div key={i} className="rounded" style={{ width: 36, height: 36, background: c, border: "1px solid rgba(0,0,0,0.1)" }} title={c} />
                  ))}
                </div>
                <div className="mt-2" style={{ fontFamily: form.fontHeading }}>
                  <span className="fw-bold" style={{ color: form.primaryColor }}>Heading Font: {form.fontHeading}</span>
                </div>
                <div style={{ fontFamily: form.fontBody, fontSize: 13, color: "#666" }}>Body Font: {form.fontBody}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="col-12 col-lg-6">
          <div className="card">
            <div className="card-header"><h3 className="card-title">Footer Content</h3></div>
            <div className="card-body">
              <div className="mb-3">
                <label className="form-label">Footer Description</label>
                <textarea className="form-control" rows={3} value={form.footerText} onChange={(e) => set("footerText", e.target.value)} placeholder="Brief company description for footer..." />
              </div>
              <div className="mb-3">
                <label className="form-label">Copyright Text</label>
                <input className="form-control" value={form.footerCopyright} onChange={(e) => set("footerCopyright", e.target.value)} placeholder={`© ${new Date().getFullYear()} Company Name. All rights reserved.`} />
              </div>
              <div>
                <label className="form-label">Social Links</label>
                <div className="row g-2">
                  {Object.keys(form.socialLinks as any).map((platform) => (
                    <div key={platform} className="col-6">
                      <div className="input-group input-group-sm">
                        <span className="input-group-text" style={{ textTransform: "capitalize", fontSize: 11 }}>{platform}</span>
                        <input className="form-control" placeholder={`https://${platform}.com/...`}
                          value={(form.socialLinks as any)[platform] ?? ""}
                          onChange={(e) => setSocial(platform, e.target.value)} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Custom Code */}
        <div className="col-12 col-lg-6">
          <div className="card">
            <div className="card-header"><h3 className="card-title">Custom Code</h3></div>
            <div className="card-body">
              <div className="mb-3">
                <label className="form-label">Custom CSS</label>
                <textarea className="form-control font-monospace" rows={6} value={form.customCss}
                  onChange={(e) => set("customCss", e.target.value)}
                  placeholder="/* Add custom CSS here */&#10;.hero { background: linear-gradient(...); }" />
              </div>
              <div>
                <label className="form-label">Custom JavaScript</label>
                <textarea className="form-control font-monospace" rows={4} value={form.customJs}
                  onChange={(e) => set("customJs", e.target.value)}
                  placeholder="// Add custom JS here&#10;console.log('Site loaded');" />
                <div className="form-hint text-warning">⚠ Custom JS runs on every page. Use with caution.</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
