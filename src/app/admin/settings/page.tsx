"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/ui/PageHeader";
import { IconDeviceFloppy } from "@tabler/icons-react";

export default function SettingsPage() {
  const [settings, setSettings] = useState<Record<string, any>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings").then(r => r.json()).then(d => { if (d.success) setSettings(d.data ?? {}); });
  }, []);

  function set(key: string, value: any) {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSave() {
    setSaving(true);
    const res = await fetch("/api/admin/settings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(settings) });
    const d = await res.json();
    setSaving(false);
    if (d.success) { setSaved(true); setTimeout(() => setSaved(false), 2000); }
    else alert(d.message);
  }

  return (
    <div>
      <PageHeader
        title="Platform Settings"
        subtitle="Configure global platform settings"
        breadcrumbs={[{ label: "Settings" }]}
        actions={
          <button className="btn btn-primary d-flex align-items-center gap-1" onClick={handleSave} disabled={saving}>
            {saving ? <span className="spinner-border spinner-border-sm me-1" /> : <IconDeviceFloppy size={16} />}
            {saved ? "Saved!" : "Save Settings"}
          </button>
        }
      />

      <div className="row g-3">
        {/* General */}
        <div className="col-12 col-md-6">
          <div className="card">
            <div className="card-header"><h3 className="card-title">General</h3></div>
            <div className="card-body">
              <div className="mb-3">
                <label className="form-label">Platform Name</label>
                <input className="form-control" value={settings.platformName ?? ""} onChange={(e) => set("platformName", e.target.value)} />
              </div>
              <div className="mb-3">
                <label className="form-label">Support Email</label>
                <input className="form-control" type="email" value={settings.supportEmail ?? ""} onChange={(e) => set("supportEmail", e.target.value)} />
              </div>
              <div className="mb-3">
                <label className="form-label">Default Timezone</label>
                <select className="form-select" value={settings.timezone ?? "UTC"} onChange={(e) => set("timezone", e.target.value)}>
                  {["UTC", "America/New_York", "America/Los_Angeles", "Europe/London", "Asia/Dubai", "Asia/Kolkata", "Asia/Singapore"].map((tz) => (
                    <option key={tz} value={tz}>{tz}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Email */}
        <div className="col-12 col-md-6">
          <div className="card">
            <div className="card-header"><h3 className="card-title">Email / SMTP</h3></div>
            <div className="card-body">
              <div className="mb-3">
                <label className="form-label">SMTP Host</label>
                <input className="form-control" value={settings.smtpHost ?? ""} onChange={(e) => set("smtpHost", e.target.value)} />
              </div>
              <div className="row g-2 mb-3">
                <div className="col-6">
                  <label className="form-label">SMTP Port</label>
                  <input className="form-control" value={settings.smtpPort ?? "587"} onChange={(e) => set("smtpPort", e.target.value)} />
                </div>
                <div className="col-6">
                  <label className="form-label">From Email</label>
                  <input className="form-control" value={settings.fromEmail ?? ""} onChange={(e) => set("fromEmail", e.target.value)} />
                </div>
              </div>
              <div className="mb-3">
                <label className="form-label">Resend API Key</label>
                <input className="form-control" type="password" value={settings.resendApiKey ?? ""} onChange={(e) => set("resendApiKey", e.target.value)} />
              </div>
            </div>
          </div>
        </div>

        {/* WhatsApp */}
        <div className="col-12 col-md-6">
          <div className="card">
            <div className="card-header"><h3 className="card-title">WhatsApp Business API</h3></div>
            <div className="card-body">
              <div className="mb-3">
                <label className="form-label">API URL</label>
                <input className="form-control" value={settings.whatsappApiUrl ?? ""} onChange={(e) => set("whatsappApiUrl", e.target.value)} />
              </div>
              <div className="mb-3">
                <label className="form-label">API Token</label>
                <input className="form-control" type="password" value={settings.whatsappToken ?? ""} onChange={(e) => set("whatsappToken", e.target.value)} />
              </div>
              <div className="mb-3">
                <label className="form-label">Phone Number ID</label>
                <input className="form-control" value={settings.whatsappPhoneId ?? ""} onChange={(e) => set("whatsappPhoneId", e.target.value)} />
              </div>
            </div>
          </div>
        </div>

        {/* Media */}
        <div className="col-12 col-md-6">
          <div className="card">
            <div className="card-header"><h3 className="card-title">Media Storage</h3></div>
            <div className="card-body">
              <div className="mb-3">
                <label className="form-label">Storage Provider</label>
                <select className="form-select" value={settings.storageProvider ?? "local"} onChange={(e) => set("storageProvider", e.target.value)}>
                  <option value="local">Local Storage</option>
                  <option value="cloudinary">Cloudinary</option>
                  <option value="s3">AWS S3</option>
                </select>
              </div>
              {settings.storageProvider === "cloudinary" && (
                <>
                  <div className="mb-3">
                    <label className="form-label">Cloud Name</label>
                    <input className="form-control" value={settings.cloudinaryName ?? ""} onChange={(e) => set("cloudinaryName", e.target.value)} />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">API Key</label>
                    <input className="form-control" value={settings.cloudinaryKey ?? ""} onChange={(e) => set("cloudinaryKey", e.target.value)} />
                  </div>
                </>
              )}
              {settings.storageProvider === "s3" && (
                <>
                  <div className="mb-3">
                    <label className="form-label">S3 Bucket</label>
                    <input className="form-control" value={settings.s3Bucket ?? ""} onChange={(e) => set("s3Bucket", e.target.value)} />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">S3 Region</label>
                    <input className="form-control" value={settings.s3Region ?? ""} onChange={(e) => set("s3Region", e.target.value)} />
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
