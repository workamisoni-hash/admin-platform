"use client";

import { useEffect, useState, use } from "react";
import SectionRenderer from "@/components/renderer/SectionRenderer";
import {
  IconGlobe,
  IconClock,
  IconCloudUpload,
  IconCheck,
  IconAlertTriangle,
  IconEye,
  IconEdit,
  IconExternalLink,
  IconLoader,
} from "@tabler/icons-react";

interface GuestPageProps {
  params: Promise<{ token: string }>;
}

export default function GuestEditorPage({ params }: GuestPageProps) {
  const { token } = use(params);

  // Link details & configuration
  const [linkDetails, setLinkDetails] = useState<any>(null);
  const [originalSettings, setOriginalSettings] = useState<any>({});
  const [allowedFields, setAllowedFields] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form edit state
  const [editState, setEditState] = useState({
    heading: "",
    subheading: "",
    description: "",
    buttonText: "",
    image: "",
  });

  // UI state
  const [activeTab, setActiveTab] = useState<"edit" | "preview">("edit");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<{
    status: "draft" | "approved";
    message: string;
  } | null>(null);

  useEffect(() => {
    fetchLinkDetails();
  }, [token]);

  async function fetchLinkDetails() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/public/guest-editor/${token}`);
      const d = await res.json();
      if (d.success) {
        setLinkDetails(d.data);
        setAllowedFields(d.data.allowedFields || []);
        setEditState({
          heading: d.data.currentValues.heading || "",
          subheading: d.data.currentValues.subheading || "",
          description: d.data.currentValues.description || "",
          buttonText: d.data.currentValues.buttonText || "",
          image: d.data.currentValues.image || "",
        });

        // We fetch the full page to obtain the original section settings for preview rendering
        const pageRes = await fetch(`/api/public/guest-editor/${token}`);
        const pageData = await pageRes.json();
        // The endpoint already returns section settings but we need to store them
        // so we don't overwrite non-editable fields (e.g. background, layout, columns)
        try {
          const original = d.data.currentValues;
          setOriginalSettings(original);
        } catch {
          setOriginalSettings({});
        }
      } else {
        setError(d.message || "Failed to load link details");
      }
    } catch (e) {
      setError("Unable to connect to the server. Please check your internet connection.");
    } finally {
      setLoading(false);
    }
  }

  // Handle file drop/upload
  async function handleFileUpload(file: File) {
    setUploading(true);
    setUploadError(null);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch(`/api/public/guest-editor/${token}/upload`, {
        method: "POST",
        body: formData,
      });
      const d = await res.json();
      if (d.success) {
        setEditState((prev) => ({ ...prev, image: d.data.url }));
      } else {
        setUploadError(d.message || "Upload failed");
      }
    } catch (e) {
      setUploadError("Network error during file upload");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setSubmitResult(null);

    try {
      const res = await fetch(`/api/public/guest-editor/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editState),
      });
      const d = await res.json();
      if (d.success) {
        setSubmitResult({
          status: d.data.status,
          message: d.data.message,
        });
        // Scroll to top or show modal
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        alert(d.message || "Failed to submit changes");
      }
    } catch (e) {
      alert("Network error during submission");
    } finally {
      setSubmitting(false);
    }
  }

  // Re-construct the section object for real-time preview rendering
  const getPreviewSection = () => {
    if (!linkDetails) return null;

    // Build the settings JSON by combining unmodified settings with edited values
    const settings = {
      heading: allowedFields.includes("heading") ? editState.heading : originalSettings.heading,
      subheading: allowedFields.includes("subheading") ? editState.subheading : originalSettings.subheading,
      description: allowedFields.includes("description") ? editState.description : originalSettings.description,
      imageUrl: allowedFields.includes("image") ? editState.image : originalSettings.image,
      buttons: allowedFields.includes("buttonText")
        ? [{ label: editState.buttonText, url: "#", style: "primary" }]
        : undefined,
    };

    return {
      id: linkDetails.id,
      pageId: "",
      type: linkDetails.sectionType,
      settings: JSON.stringify(settings),
      order: 0,
      visible: true,
    };
  };

  if (loading) {
    return (
      <div
        className="d-flex flex-column align-items-center justify-content-center bg-dark"
        style={{ minHeight: "100vh", color: "#f8fafc" }}
      >
        <IconLoader className="spinner-border text-primary border-0" size={48} />
        <h4 className="mt-3 fw-bold">Verifying Secure Link...</h4>
        <p className="text-muted">Please wait while we connect to the server.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className="d-flex flex-column align-items-center justify-content-center bg-dark text-center px-4"
        style={{ minHeight: "100vh", color: "#f8fafc" }}
      >
        <div className="card shadow-lg p-5 bg-dark border border-secondary" style={{ maxWidth: 500 }}>
          <div className="text-danger mb-4">
            <IconAlertTriangle size={64} />
          </div>
          <h2 className="fw-extrabold mb-3">Access Denied</h2>
          <p className="text-muted mb-4">{error}</p>
          <div className="accent-line mb-4" />
          <p className="small text-secondary">
            If you believe this is an error, please contact the administrator who generated this link.
          </p>
        </div>
      </div>
    );
  }

  const previewSection = getPreviewSection();

  return (
    <div className="guest-editor-layout">
      {/* Premium Header */}
      <header className="guest-header">
        <div className="container-fluid px-4 d-flex align-items-center justify-content-between h-100">
          <div className="d-flex align-items-center gap-2">
            <IconGlobe size={24} className="text-primary animate-pulse" />
            <div>
              <h5 className="fw-extrabold mb-0" style={{ letterSpacing: "-0.5px" }}>
                {linkDetails.websiteName}
              </h5>
              <div className="text-muted small">
                Guest Portal &bull; Page: <span className="fw-semibold">/{linkDetails.pageTitle}</span>
              </div>
            </div>
          </div>
          <div className="d-flex align-items-center gap-3">
            {linkDetails.expiresAt && (
              <span className="badge bg-warning-lt text-warning d-flex align-items-center gap-1 py-2 px-3 rounded-pill">
                <IconClock size={14} /> Exp: {new Date(linkDetails.expiresAt).toLocaleDateString()}
              </span>
            )}
            <span className="badge bg-primary-lt text-primary py-2 px-3 rounded-pill">
              Editing: {linkDetails.sectionTitle}
            </span>
          </div>
        </div>
      </header>

      {/* Main Split Screen */}
      <main className="guest-body">
        {/* Toggle tabs for mobile view */}
        <div className="d-flex d-md-none bg-dark border-bottom border-secondary sticky-top" style={{ top: 0, zIndex: 100 }}>
          <button
            className={`flex-fill py-3 border-0 bg-transparent text-white fw-bold ${
              activeTab === "edit" ? "border-bottom border-primary active-tab" : "opacity-50"
            }`}
            onClick={() => setActiveTab("edit")}
          >
            <IconEdit size={16} className="me-1" /> Edit Form
          </button>
          <button
            className={`flex-fill py-3 border-0 bg-transparent text-white fw-bold ${
              activeTab === "preview" ? "border-bottom border-primary active-tab" : "opacity-50"
            }`}
            onClick={() => setActiveTab("preview")}
          >
            <IconEye size={16} className="me-1" /> Live Preview
          </button>
        </div>

        <div className="row g-0 h-100 flex-fill">
          {/* Form Editor Column */}
          <div
            className={`col-12 col-md-5 bg-dark border-end border-secondary guest-sidebar overflow-y-auto px-4 py-4 ${
              activeTab !== "edit" ? "d-none d-md-block" : ""
            }`}
          >
            {submitResult ? (
              <div className="card shadow-lg border border-success bg-dark text-white p-4 my-3 rounded-3 text-center">
                <div className="text-success mb-3">
                  <IconCheck size={48} />
                </div>
                <h3 className="fw-bold mb-2">Changes Submitted!</h3>
                <p className="text-muted small mb-4">{submitResult.message}</p>
                <div className="accent-line mb-4" />
                <button
                  className="btn btn-outline-primary w-100"
                  onClick={() => setSubmitResult(null)}
                >
                  Make More Edits
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="d-flex flex-column gap-4">
                <div className="editor-intro">
                  <h4 className="fw-bold text-white mb-2">Content Editor</h4>
                  <p className="text-muted small">
                    Make changes below. Your website updates will refresh in the live preview on the right instantly!
                  </p>
                </div>

                {allowedFields.includes("heading") && (
                  <div className="form-group">
                    <label className="form-label fw-bold text-light">Heading</label>
                    <input
                      type="text"
                      className="form-control bg-dark border-secondary text-white"
                      value={editState.heading}
                      onChange={(e) => setEditState({ ...editState, heading: e.target.value })}
                      placeholder="Enter section heading..."
                    />
                  </div>
                )}

                {allowedFields.includes("subheading") && (
                  <div className="form-group">
                    <label className="form-label fw-bold text-light">Subheading</label>
                    <input
                      type="text"
                      className="form-control bg-dark border-secondary text-white"
                      value={editState.subheading}
                      onChange={(e) => setEditState({ ...editState, subheading: e.target.value })}
                      placeholder="Enter section subheading..."
                    />
                  </div>
                )}

                {allowedFields.includes("description") && (
                  <div className="form-group">
                    <label className="form-label fw-bold text-light">Description</label>
                    <textarea
                      rows={5}
                      className="form-control bg-dark border-secondary text-white"
                      value={editState.description}
                      onChange={(e) => setEditState({ ...editState, description: e.target.value })}
                      placeholder="Enter section description..."
                    />
                  </div>
                )}

                {allowedFields.includes("buttonText") && (
                  <div className="form-group">
                    <label className="form-label fw-bold text-light">Button Label</label>
                    <input
                      type="text"
                      className="form-control bg-dark border-secondary text-white"
                      value={editState.buttonText}
                      onChange={(e) => setEditState({ ...editState, buttonText: e.target.value })}
                      placeholder="Enter button text..."
                    />
                  </div>
                )}

                {allowedFields.includes("image") && (
                  <div className="form-group">
                    <label className="form-label fw-bold text-light">Section Image</label>
                    <div
                      className="upload-dropzone p-4 rounded-3 border-2 border-dashed border-secondary text-center position-relative bg-dark-lt hover-glow"
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (e.dataTransfer.files?.length) {
                          handleFileUpload(e.dataTransfer.files[0]);
                        }
                      }}
                    >
                      <input
                        type="file"
                        id="guest-file-input"
                        className="d-none"
                        accept="image/*"
                        onChange={(e) => {
                          if (e.target.files?.length) {
                            handleFileUpload(e.target.files[0]);
                          }
                        }}
                      />

                      {uploading ? (
                        <div className="py-2">
                          <span className="spinner-border spinner-border-sm me-2 text-primary" />
                          <span className="text-muted small">Uploading file...</span>
                        </div>
                      ) : (
                        <label htmlFor="guest-file-input" style={{ cursor: "pointer" }} className="mb-0">
                          <IconCloudUpload size={36} className="text-primary mb-2" />
                          <div className="text-light fw-bold small">Drag & Drop Image Here</div>
                          <div className="text-muted small mt-1">Or click to browse files</div>
                          <div className="text-secondary small mt-2" style={{ fontSize: 10 }}>
                            PNG, JPG, WEBP or GIF (Max 5MB)
                          </div>
                        </label>
                      )}
                    </div>

                    {uploadError && (
                      <div className="text-danger small mt-1 d-flex align-items-center gap-1">
                        <IconAlertTriangle size={12} /> {uploadError}
                      </div>
                    )}

                    {editState.image && (
                      <div className="mt-3 p-2 bg-dark-lt border border-secondary rounded-3 d-flex align-items-center justify-content-between">
                        <div className="d-flex align-items-center gap-2">
                          <img
                            src={editState.image}
                            alt=""
                            className="rounded"
                            style={{ width: 48, height: 32, objectFit: "cover" }}
                          />
                          <div className="text-truncate text-muted small" style={{ maxWidth: 160 }}>
                            Uploaded Image
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn btn-sm btn-ghost-danger py-1"
                          onClick={() => setEditState({ ...editState, image: "" })}
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <div className="accent-line my-2" />

                <button
                  type="submit"
                  className="btn btn-primary btn-lg w-100 d-flex align-items-center justify-content-center gap-2"
                  disabled={submitting}
                >
                  {submitting && <span className="spinner-border spinner-border-sm" />}
                  {linkDetails.saveMode === "direct" ? "Publish Changes Live" : "Submit Draft for Approval"}
                </button>
              </form>
            )}
          </div>

          {/* Live Preview Column */}
          <div
            className={`col-12 col-md-7 bg-white guest-preview overflow-y-auto px-0 ${
              activeTab !== "preview" ? "d-none d-md-block" : ""
            }`}
          >
            {/* Live Preview Header Banner */}
            <div className="bg-light border-bottom border-secondary-lt px-3 py-2 d-flex align-items-center justify-content-between">
              <span className="text-muted fw-bold small d-flex align-items-center gap-1">
                <span className="dot dot-success animate-pulse" /> Live Preview (Updates Real-time)
              </span>
              <span className="badge bg-secondary-lt text-secondary font-monospace" style={{ fontSize: 10 }}>
                {linkDetails.sectionType.toUpperCase()}
              </span>
            </div>

            {/* Visual Section Rendering */}
            <div className="section-viewport">
              {previewSection && (
                <SectionRenderer
                  section={previewSection as any}
                  websiteId="guest-edit-preview"
                />
              )}
            </div>
          </div>
        </div>
      </main>

      <style jsx global>{`
        .guest-editor-layout {
          height: 100vh;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          background-color: #0f172a;
          color: #f8fafc;
          font-family: var(--tblr-font-sans-serif, Inter, -apple-system, sans-serif);
        }
        .guest-header {
          height: 70px;
          border-bottom: 1px solid #334155;
          background: rgba(15, 23, 42, 0.8);
          backdrop-filter: blur(12px);
          z-index: 10;
        }
        .guest-body {
          display: flex;
          flex: 1;
          overflow: hidden;
        }
        .guest-sidebar {
          height: calc(100vh - 70px);
        }
        .guest-preview {
          height: calc(100vh - 70px);
          background: #f8fafc;
        }
        .section-viewport {
          padding: 0;
          min-height: 100%;
        }
        .upload-dropzone {
          transition: all 0.3s ease;
        }
        .upload-dropzone:hover {
          border-color: var(--tblr-primary) !important;
          background: rgba(32, 107, 196, 0.05) !important;
        }
        .bg-dark-lt {
          background-color: #1e293b !important;
        }
        .active-tab {
          color: var(--tblr-primary) !important;
        }
        .dot {
          display: inline-block;
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }
        .dot-success {
          background-color: #2fb344;
        }
        .animate-pulse {
          animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: .5; }
        }
        @media (max-width: 767.98px) {
          .guest-sidebar, .guest-preview {
            height: calc(100vh - 120px);
          }
        }
      `}</style>
    </div>
  );
}
