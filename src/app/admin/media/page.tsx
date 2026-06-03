"use client";

import { useEffect, useState, useRef } from "react";
import PageHeader from "@/components/ui/PageHeader";
import { IconUpload, IconTrash, IconPhoto, IconFile, IconVideo, IconFolder } from "@tabler/icons-react";

export default function MediaPage() {
  const [assets, setAssets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [websiteId, setWebsiteId] = useState("");
  const [websites, setWebsites] = useState<any[]>([]);
  const [folder, setFolder] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  async function load() {
    setLoading(true);
    const params = new URLSearchParams({ limit: "50", ...(websiteId ? { websiteId } : {}), ...(folder ? { folder } : {}) });
    const res = await fetch(`/api/admin/media?${params}`);
    const d = await res.json();
    if (d.success) setAssets(d.data.data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
    fetch("/api/admin/websites?limit=100").then(r => r.json()).then(d => { if (d.success) setWebsites(d.data.data); });
  }, [websiteId, folder]);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files?.length) return;
    setUploading(true);
    const formData = new FormData();
    Array.from(files).forEach((f) => formData.append("files", f));
    if (websiteId) formData.append("websiteId", websiteId);
    if (folder) formData.append("folder", folder);
    const res = await fetch("/api/admin/media", { method: "POST", body: formData });
    const d = await res.json();
    setUploading(false);
    if (d.success) load();
    else alert(d.message);
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this file?")) return;
    await fetch(`/api/admin/media/${id}`, { method: "DELETE" });
    load();
  }

  function getIcon(type: string) {
    if (type.startsWith("image")) return <IconPhoto size={24} className="text-primary" />;
    if (type.startsWith("video")) return <IconVideo size={24} className="text-warning" />;
    return <IconFile size={24} className="text-secondary" />;
  }

  return (
    <div>
      <PageHeader
        title="Media Manager"
        subtitle="Upload and manage all media files"
        breadcrumbs={[{ label: "Media" }]}
        actions={
          <button className="btn btn-primary d-flex align-items-center gap-1" onClick={() => fileRef.current?.click()} disabled={uploading}>
            {uploading ? <span className="spinner-border spinner-border-sm me-1" /> : <IconUpload size={16} />}
            Upload Files
          </button>
        }
      />

      <input ref={fileRef} type="file" multiple accept="image/*,video/*,.pdf,.doc,.docx" className="d-none" onChange={handleUpload} />

      <div className="row g-3 mb-3">
        <div className="col-auto">
          <select className="form-select form-select-sm" style={{ width: 200 }} value={websiteId} onChange={(e) => setWebsiteId(e.target.value)}>
            <option value="">All Websites</option>
            {websites.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
          </select>
        </div>
        <div className="col-auto">
          <input className="form-control form-control-sm" style={{ width: 160 }} placeholder="Folder name" value={folder} onChange={(e) => setFolder(e.target.value)} />
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5"><span className="spinner-border" /></div>
      ) : assets.length === 0 ? (
        <div className="card">
          <div className="card-body text-center py-5">
            <IconPhoto size={48} className="text-muted mb-3" />
            <div className="text-muted">No media files yet. Upload your first file.</div>
            <button className="btn btn-primary mt-3" onClick={() => fileRef.current?.click()}>
              <IconUpload size={16} className="me-1" /> Upload Files
            </button>
          </div>
        </div>
      ) : (
        <div className="row g-3">
          {assets.map((asset) => (
            <div key={asset.id} className="col-6 col-md-3 col-xl-2">
              <div className="card h-100">
                <div className="card-body p-2 text-center">
                  {asset.type?.startsWith("image") ? (
                    <img src={asset.url} alt={asset.name} className="img-fluid rounded mb-2" style={{ height: 80, objectFit: "cover", width: "100%" }} />
                  ) : (
                    <div className="d-flex align-items-center justify-content-center mb-2" style={{ height: 80 }}>
                      {getIcon(asset.type ?? "")}
                    </div>
                  )}
                  <div className="text-truncate" style={{ fontSize: 11 }} title={asset.name}>{asset.name}</div>
                  <div className="text-muted" style={{ fontSize: 10 }}>{asset.size ? `${Math.round(asset.size / 1024)}KB` : ""}</div>
                </div>
                <div className="card-footer p-1 d-flex justify-content-between">
                  <a href={asset.url} target="_blank" rel="noreferrer" className="btn btn-sm btn-ghost-primary p-1">
                    <IconPhoto size={12} />
                  </a>
                  <button className="btn btn-sm btn-ghost-danger p-1" onClick={() => handleDelete(asset.id)}>
                    <IconTrash size={12} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
