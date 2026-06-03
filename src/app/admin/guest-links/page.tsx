"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/ui/PageHeader";
import DataTable, { Column } from "@/components/ui/DataTable";
import StatusBadge from "@/components/ui/StatusBadge";
import Modal from "@/components/ui/Modal";
import {
  IconPlus,
  IconEdit,
  IconTrash,
  IconLink,
  IconCopy,
  IconCheck,
  IconClock,
  IconCircleCheck,
  IconAlertCircle,
  IconInbox,
  IconExternalLink,
} from "@tabler/icons-react";

interface GuestLink {
  id: string;
  pageId: string;
  sectionId: string;
  token: string;
  allowedFields: string[];
  expiresAt: string | null;
  isActive: boolean;
  saveMode: "draft" | "direct";
  createdAt: string;
  page: {
    title: string;
    slug: string;
    website: {
      name: string;
    };
  };
  section: {
    type: string;
    title: string | null;
  };
  submissions: any[];
}

export default function GuestLinksPage() {
  const [data, setData] = useState<GuestLink[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<"create" | "edit" | "review" | "generated" | null>(null);
  const [selectedLink, setSelectedLink] = useState<GuestLink | null>(null);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  // Lists for dropdowns in create modal
  const [websites, setWebsites] = useState<any[]>([]);
  const [pages, setPages] = useState<any[]>([]);
  const [sections, setSections] = useState<any[]>([]);

  // Create form state
  const [form, setForm] = useState({
    websiteId: "",
    pageId: "",
    sectionId: "",
    allowedFields: {
      heading: true,
      subheading: true,
      description: true,
      buttonText: true,
      image: true,
    },
    expiresAt: "",
    saveMode: "draft" as "draft" | "direct",
  });

  // Edit form state
  const [editForm, setEditForm] = useState({
    allowedFields: {
      heading: false,
      subheading: false,
      description: false,
      buttonText: false,
      image: false,
    },
    expiresAt: "",
    isActive: true,
    saveMode: "draft" as "draft" | "direct",
  });

  // Generated link details
  const [generatedLinkUrl, setGeneratedLinkUrl] = useState("");
  const [saving, setSaving] = useState(false);

  // Submissions review state
  const [reviewSubmissions, setReviewSubmissions] = useState<any[]>([]);
  const [reviewLoading, setReviewLoading] = useState(false);

  async function load(p = page) {
    setLoading(true);
    const params = new URLSearchParams({ page: String(p), limit: "15" });
    try {
      const res = await fetch(`/api/admin/guest-links?${params}`);
      const d = await res.json();
      if (d.success) {
        setData(d.data.data);
        setTotal(d.data.pagination.total);
      }
    } catch (e) {
      console.error("Error loading guest links:", e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    fetch("/api/admin/websites?limit=100")
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setWebsites(d.data.data);
      });
  }, [page]);

  // Load pages when website changes
  useEffect(() => {
    if (!form.websiteId) {
      setPages([]);
      return;
    }
    fetch(`/api/admin/pages?limit=100&websiteId=${form.websiteId}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setPages(d.data.data);
      });
    setForm((f) => ({ ...f, pageId: "", sectionId: "" }));
  }, [form.websiteId]);

  // Load sections when page changes
  useEffect(() => {
    if (!form.pageId) {
      setSections([]);
      return;
    }
    fetch(`/api/admin/pages/${form.pageId}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success && d.data) {
          setSections(d.data.sections || []);
        }
      });
    setForm((f) => ({ ...f, sectionId: "" }));
  }, [form.pageId]);

  async function handleCreateLink() {
    if (!form.pageId || !form.sectionId) {
      alert("Please select both a page and a section");
      return;
    }

    setSaving(true);
    const allowed = Object.entries(form.allowedFields)
      .filter(([_, enabled]) => enabled)
      .map(([field]) => field);

    try {
      const res = await fetch("/api/admin/guest-links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pageId: form.pageId,
          sectionId: form.sectionId,
          allowedFields: allowed,
          expiresAt: form.expiresAt || null,
          saveMode: form.saveMode,
        }),
      });

      const d = await res.json();
      if (d.success) {
        const appUrl = window.location.origin;
        setGeneratedLinkUrl(`${appUrl}/guest-editor/${d.data.token}`);
        setModal("generated");
        load();
      } else {
        alert(d.message || "Failed to generate link");
      }
    } catch (e) {
      alert("An error occurred while generating link");
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdateLink() {
    if (!selectedLink) return;

    setSaving(true);
    const allowed = Object.entries(editForm.allowedFields)
      .filter(([_, enabled]) => enabled)
      .map(([field]) => field);

    try {
      const res = await fetch(`/api/admin/guest-links/${selectedLink.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          allowedFields: allowed,
          expiresAt: editForm.expiresAt || null,
          isActive: editForm.isActive,
          saveMode: editForm.saveMode,
        }),
      });

      const d = await res.json();
      if (d.success) {
        setModal(null);
        load();
      } else {
        alert(d.message || "Failed to update link");
      }
    } catch (e) {
      alert("An error occurred while updating link");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteLink(id: string) {
    if (!confirm("Are you sure you want to delete this guest link? All associated submissions will be deleted as well.")) return;

    try {
      const res = await fetch(`/api/admin/guest-links/${id}`, {
        method: "DELETE",
      });
      const d = await res.json();
      if (d.success) {
        load();
      } else {
        alert(d.message || "Failed to delete link");
      }
    } catch (e) {
      alert("An error occurred while deleting link");
    }
  }

  async function openReviewModal(link: GuestLink) {
    setSelectedLink(link);
    setReviewLoading(true);
    setModal("review");
    try {
      const res = await fetch(`/api/admin/guest-links/${link.id}/submissions`);
      const d = await res.json();
      if (d.success) {
        setReviewSubmissions(d.data);
      }
    } catch (e) {
      console.error("Error loading submissions:", e);
    } finally {
      setReviewLoading(false);
    }
  }

  async function handleApproveSubmission(subId: string) {
    if (!confirm("Are you sure you want to approve this submission? It will update the live website content immediately.")) return;

    try {
      const res = await fetch(`/api/admin/guest-links/submissions/${subId}/approve`, {
        method: "POST",
      });
      const d = await res.json();
      if (d.success) {
        // Refresh list
        if (selectedLink) {
          openReviewModal(selectedLink);
        }
        load();
      } else {
        alert(d.message || "Failed to approve submission");
      }
    } catch (e) {
      alert("An error occurred while approving submission");
    }
  }

  async function handleRejectSubmission(subId: string) {
    if (!confirm("Are you sure you want to reject and delete this submission?")) return;

    try {
      const res = await fetch(`/api/admin/guest-links/submissions/${subId}/reject`, {
        method: "POST",
      });
      const d = await res.json();
      if (d.success) {
        if (selectedLink) {
          openReviewModal(selectedLink);
        }
        load();
      } else {
        alert(d.message || "Failed to reject submission");
      }
    } catch (e) {
      alert("An error occurred while rejecting submission");
    }
  }

  function handleCopy(token: string) {
    const appUrl = window.location.origin;
    navigator.clipboard.writeText(`${appUrl}/guest-editor/${token}`);
    setCopiedToken(token);
    setTimeout(() => setCopiedToken(null), 2000);
  }

  const columns: Column<GuestLink>[] = [
    {
      key: "page",
      label: "Website / Page / Section",
      render: (r) => (
        <div>
          <div className="fw-semibold text-dark">{r.page.website.name}</div>
          <div className="text-muted small">
            Page: <span className="fw-medium">/{r.page.slug}</span>
          </div>
          <div className="text-primary small" style={{ textTransform: "capitalize" }}>
            Section: <span className="fw-medium">{r.section.title || r.section.type}</span> ({r.section.type})
          </div>
        </div>
      ),
    },
    {
      key: "allowedFields",
      label: "Allowed Edit Fields",
      render: (r) => (
        <div className="d-flex flex-wrap gap-1">
          {r.allowedFields.length === 0 ? (
            <span className="text-muted small">None</span>
          ) : (
            r.allowedFields.map((field) => (
              <span key={field} className="badge bg-blue-lt text-blue small" style={{ fontSize: 11 }}>
                {field === "buttonText" ? "Button Text" : field.charAt(0).toUpperCase() + field.slice(1)}
              </span>
            ))
          )}
        </div>
      ),
    },
    {
      key: "saveMode",
      label: "Flow / Expiry",
      render: (r) => {
        const isExpired = r.expiresAt && new Date(r.expiresAt) < new Date();
        return (
          <div>
            <div className="mb-1">
              {r.saveMode === "direct" ? (
                <span className="badge bg-danger-lt text-danger">Direct Update</span>
              ) : (
                <span className="badge bg-info-lt text-info">Draft Approval</span>
              )}
            </div>
            <div className="text-muted small">
              {r.expiresAt ? (
                <span className={isExpired ? "text-danger fw-semibold" : ""}>
                  Exp: {new Date(r.expiresAt).toLocaleDateString()}
                  {isExpired && " (Expired)"}
                </span>
              ) : (
                <span>No Expiration</span>
              )}
            </div>
          </div>
        );
      },
    },
    {
      key: "isActive",
      label: "Status",
      render: (r) => {
        const isExpired = r.expiresAt && new Date(r.expiresAt) < new Date();
        return (
          <div>
            {r.isActive && !isExpired ? (
              <StatusBadge status="active" />
            ) : isExpired ? (
              <span className="badge bg-danger-lt text-danger">Expired</span>
            ) : (
              <StatusBadge status="inactive" />
            )}
          </div>
        );
      },
    },
    {
      key: "submissions",
      label: "Submissions",
      render: (r) => {
        const draftsCount = r.submissions.filter((s) => s.status === "draft").length;
        const approvedCount = r.submissions.filter((s) => s.status === "approved").length;

        return (
          <div>
            {r.saveMode === "draft" && draftsCount > 0 ? (
              <button
                className="btn btn-sm btn-warning d-inline-flex align-items-center gap-1"
                onClick={() => openReviewModal(r)}
              >
                <IconClock size={12} /> {draftsCount} Drafts
              </button>
            ) : r.saveMode === "draft" ? (
              <button
                className="btn btn-sm btn-ghost-secondary d-inline-flex align-items-center gap-1"
                onClick={() => openReviewModal(r)}
              >
                <IconInbox size={12} /> No drafts ({approvedCount} approved)
              </button>
            ) : (
              <span className="text-muted small">{approvedCount} changes applied</span>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div>
      <PageHeader
        title="Guest Editor Links"
        subtitle="Generate secure unique links for clients to edit specific website sections without full admin access"
        breadcrumbs={[{ label: "Guest Links" }]}
        actions={
          <button
            className="btn btn-primary d-flex align-items-center gap-1"
            onClick={() => {
              setForm({
                websiteId: "",
                pageId: "",
                sectionId: "",
                allowedFields: {
                  heading: true,
                  subheading: true,
                  description: true,
                  buttonText: true,
                  image: true,
                },
                expiresAt: "",
                saveMode: "draft",
              });
              setModal("create");
            }}
          >
            <IconPlus size={16} /> Create Link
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
            limit={15}
            loading={loading}
            onPageChange={setPage}
            actions={(row) => (
              <div className="d-flex gap-1 justify-content-end">
                <button
                  className="btn btn-sm btn-ghost-primary"
                  title="Copy Guest URL"
                  onClick={() => handleCopy(row.token)}
                >
                  {copiedToken === row.token ? (
                    <IconCheck className="text-success" size={14} />
                  ) : (
                    <IconCopy size={14} />
                  )}
                </button>
                <a
                  href={`/guest-editor/${row.token}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-sm btn-ghost-secondary"
                  title="Visit Guest Page"
                >
                  <IconExternalLink size={14} />
                </a>
                <button
                  className="btn btn-sm btn-ghost-primary"
                  title="Edit Link Configuration"
                  onClick={() => {
                    setSelectedLink(row);
                    const fieldsObj = {
                      heading: row.allowedFields.includes("heading"),
                      subheading: row.allowedFields.includes("subheading"),
                      description: row.allowedFields.includes("description"),
                      buttonText: row.allowedFields.includes("buttonText"),
                      image: row.allowedFields.includes("image"),
                    };
                    setEditForm({
                      allowedFields: fieldsObj,
                      expiresAt: row.expiresAt ? row.expiresAt.substring(0, 10) : "",
                      isActive: row.isActive,
                      saveMode: row.saveMode,
                    });
                    setModal("edit");
                  }}
                >
                  <IconEdit size={14} />
                </button>
                <button
                  className="btn btn-sm btn-ghost-danger"
                  title="Delete Link"
                  onClick={() => handleDeleteLink(row.id)}
                >
                  <IconTrash size={14} />
                </button>
              </div>
            )}
          />
        </div>
      </div>

      {/* Create Link Modal */}
      <Modal
        open={modal === "create"}
        onClose={() => setModal(null)}
        title="Create Guest Edit Link"
        size="lg"
        footer={
          <>
            <button className="btn btn-ghost-secondary" onClick={() => setModal(null)}>
              Cancel
            </button>
            <button
              className="btn btn-primary"
              onClick={handleCreateLink}
              disabled={saving || !form.pageId || !form.sectionId}
            >
              {saving && <span className="spinner-border spinner-border-sm me-1" />}
              Generate Link
            </button>
          </>
        }
      >
        <div className="row g-3">
          <div className="col-12 col-md-6">
            <label className="form-label fw-semibold">1. Select Website</label>
            <select
              className="form-select"
              value={form.websiteId}
              onChange={(e) => setForm({ ...form, websiteId: e.target.value })}
            >
              <option value="">Choose Website...</option>
              {websites.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label fw-semibold">2. Select Page</label>
            <select
              className="form-select"
              value={form.pageId}
              onChange={(e) => setForm({ ...form, pageId: e.target.value })}
              disabled={!form.websiteId}
            >
              <option value="">Choose Page...</option>
              {pages.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title} (/{p.slug})
                </option>
              ))}
            </select>
          </div>

          <div className="col-12">
            <label className="form-label fw-semibold">3. Select Page Section</label>
            <select
              className="form-select"
              value={form.sectionId}
              onChange={(e) => setForm({ ...form, sectionId: e.target.value })}
              disabled={!form.pageId}
            >
              <option value="">Choose Section...</option>
              {sections.map((s, idx) => (
                <option key={s.id} value={s.id}>
                  Order {idx + 1}: {s.title || s.type} ({s.type}) {!s.visible && "[Hidden]"}
                </option>
              ))}
            </select>
          </div>

          <hr className="my-3" />

          <div className="col-12">
            <label className="form-label fw-semibold">4. Allowed Fields for Guest to Edit</label>
            <div className="d-flex flex-wrap gap-4 mt-2">
              <label className="form-check">
                <input
                  type="checkbox"
                  className="form-check-input"
                  checked={form.allowedFields.heading}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      allowedFields: { ...form.allowedFields, heading: e.target.checked },
                    })
                  }
                />
                <span className="form-check-label">Heading</span>
              </label>
              <label className="form-check">
                <input
                  type="checkbox"
                  className="form-check-input"
                  checked={form.allowedFields.subheading}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      allowedFields: { ...form.allowedFields, subheading: e.target.checked },
                    })
                  }
                />
                <span className="form-check-label">Subheading</span>
              </label>
              <label className="form-check">
                <input
                  type="checkbox"
                  className="form-check-input"
                  checked={form.allowedFields.description}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      allowedFields: { ...form.allowedFields, description: e.target.checked },
                    })
                  }
                />
                <span className="form-check-label">Description</span>
              </label>
              <label className="form-check">
                <input
                  type="checkbox"
                  className="form-check-input"
                  checked={form.allowedFields.buttonText}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      allowedFields: { ...form.allowedFields, buttonText: e.target.checked },
                    })
                  }
                />
                <span className="form-check-label">Button Text</span>
              </label>
              <label className="form-check">
                <input
                  type="checkbox"
                  className="form-check-input"
                  checked={form.allowedFields.image}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      allowedFields: { ...form.allowedFields, image: e.target.checked },
                    })
                  }
                />
                <span className="form-check-label">Images / Media</span>
              </label>
            </div>
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label fw-semibold">5. Save / Approval Workflow</label>
            <div className="mt-2">
              <label className="form-check form-check-inline me-3">
                <input
                  type="radio"
                  className="form-check-input"
                  name="saveMode"
                  checked={form.saveMode === "draft"}
                  onChange={() => setForm({ ...form, saveMode: "draft" })}
                />
                <span className="form-check-label">
                  Save as Draft (Admin Approval Required)
                </span>
              </label>
              <label className="form-check form-check-inline">
                <input
                  type="radio"
                  className="form-check-input"
                  name="saveMode"
                  checked={form.saveMode === "direct"}
                  onChange={() => setForm({ ...form, saveMode: "direct" })}
                />
                <span className="form-check-label">
                  Direct Update (Updates Live Site Immediately)
                </span>
              </label>
            </div>
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label fw-semibold">6. Expiration Date (Optional)</label>
            <input
              type="date"
              className="form-control"
              value={form.expiresAt}
              min={new Date().toISOString().split("T")[0]}
              onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
            />
          </div>
        </div>
      </Modal>

      {/* Edit Link Modal */}
      <Modal
        open={modal === "edit"}
        onClose={() => setModal(null)}
        title="Edit Guest Link Configuration"
        size="md"
        footer={
          <>
            <button className="btn btn-ghost-secondary" onClick={() => setModal(null)}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={handleUpdateLink} disabled={saving}>
              {saving && <span className="spinner-border spinner-border-sm me-1" />}
              Save Changes
            </button>
          </>
        }
      >
        <div className="row g-3">
          <div className="col-12">
            <label className="form-label fw-semibold">Link Status</label>
            <label className="form-check form-switch mt-2">
              <input
                type="checkbox"
                className="form-check-input"
                checked={editForm.isActive}
                onChange={(e) => setEditForm({ ...editForm, isActive: e.target.checked })}
              />
              <span className="form-check-label">
                Link is {editForm.isActive ? "Active (Guest can access)" : "Inactive (Access blocked)"}
              </span>
            </label>
          </div>

          <div className="col-12">
            <label className="form-label fw-semibold">Allowed Edit Fields</label>
            <div className="d-flex flex-column gap-2 mt-2">
              <label className="form-check">
                <input
                  type="checkbox"
                  className="form-check-input"
                  checked={editForm.allowedFields.heading}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      allowedFields: { ...editForm.allowedFields, heading: e.target.checked },
                    })
                  }
                />
                <span className="form-check-label">Heading</span>
              </label>
              <label className="form-check">
                <input
                  type="checkbox"
                  className="form-check-input"
                  checked={editForm.allowedFields.subheading}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      allowedFields: { ...editForm.allowedFields, subheading: e.target.checked },
                    })
                  }
                />
                <span className="form-check-label">Subheading</span>
              </label>
              <label className="form-check">
                <input
                  type="checkbox"
                  className="form-check-input"
                  checked={editForm.allowedFields.description}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      allowedFields: { ...editForm.allowedFields, description: e.target.checked },
                    })
                  }
                />
                <span className="form-check-label">Description</span>
              </label>
              <label className="form-check">
                <input
                  type="checkbox"
                  className="form-check-input"
                  checked={editForm.allowedFields.buttonText}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      allowedFields: { ...editForm.allowedFields, buttonText: e.target.checked },
                    })
                  }
                />
                <span className="form-check-label">Button Text</span>
              </label>
              <label className="form-check">
                <input
                  type="checkbox"
                  className="form-check-input"
                  checked={editForm.allowedFields.image}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      allowedFields: { ...editForm.allowedFields, image: e.target.checked },
                    })
                  }
                />
                <span className="form-check-label">Images / Media</span>
              </label>
            </div>
          </div>

          <div className="col-12">
            <label className="form-label fw-semibold">Save / Approval Workflow</label>
            <div className="mt-2">
              <label className="form-check form-check-inline me-3">
                <input
                  type="radio"
                  className="form-check-input"
                  name="editSaveMode"
                  checked={editForm.saveMode === "draft"}
                  onChange={() => setEditForm({ ...editForm, saveMode: "draft" })}
                />
                <span className="form-check-label">Save as Draft</span>
              </label>
              <label className="form-check form-check-inline">
                <input
                  type="radio"
                  className="form-check-input"
                  name="editSaveMode"
                  checked={editForm.saveMode === "direct"}
                  onChange={() => setEditForm({ ...editForm, saveMode: "direct" })}
                />
                <span className="form-check-label">Direct Update</span>
              </label>
            </div>
          </div>

          <div className="col-12">
            <label className="form-label fw-semibold">Expiration Date</label>
            <input
              type="date"
              className="form-control"
              value={editForm.expiresAt}
              min={new Date().toISOString().split("T")[0]}
              onChange={(e) => setEditForm({ ...editForm, expiresAt: e.target.value })}
            />
          </div>
        </div>
      </Modal>

      {/* Generated Link Result Modal */}
      <Modal
        open={modal === "generated"}
        onClose={() => setModal(null)}
        title="Guest Edit Link Generated Successfully!"
        size="md"
        footer={
          <button className="btn btn-primary" onClick={() => setModal(null)}>
            Done
          </button>
        }
      >
        <div className="text-center p-3">
          <div className="text-success mb-3">
            <IconCircleCheck size={48} />
          </div>
          <p className="text-muted">
            Send this secure link to your client or content editor. They will be able to edit only the allowed fields in the selected section.
          </p>

          <div className="input-group my-3">
            <input
              type="text"
              className="form-control fw-semibold"
              readOnly
              value={generatedLinkUrl}
            />
            <button
              className="btn btn-outline-primary"
              onClick={() => {
                navigator.clipboard.writeText(generatedLinkUrl);
                alert("Link copied to clipboard!");
              }}
            >
              Copy Link
            </button>
          </div>
        </div>
      </Modal>

      {/* Review Submissions Modal */}
      <Modal
        open={modal === "review"}
        onClose={() => setModal(null)}
        title={`Review Submissions — ${selectedLink?.page.website.name} (/${selectedLink?.page.slug})`}
        size="xl"
        footer={
          <button className="btn btn-ghost-secondary" onClick={() => setModal(null)}>
            Close
          </button>
        }
      >
        {reviewLoading ? (
          <div className="text-center py-5">
            <span className="spinner-border spinner-border-sm me-2" />
            Loading submissions...
          </div>
        ) : reviewSubmissions.length === 0 ? (
          <div className="text-center text-muted py-5">
            <IconInbox size={36} className="mb-2" />
            <div>No submissions received yet for this link.</div>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-vcenter card-table table-hover">
              <thead>
                <tr>
                  <th>Submitted At</th>
                  <th>Edited Content</th>
                  <th>Workflow Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {reviewSubmissions.map((sub) => (
                  <tr key={sub.id}>
                    <td>{new Date(sub.createdAt).toLocaleString()}</td>
                    <td>
                      <div className="d-flex flex-column gap-1" style={{ maxWidth: 500 }}>
                        {sub.title && (
                          <div className="small">
                            <span className="fw-semibold text-muted">Heading:</span> {sub.title}
                          </div>
                        )}
                        {sub.subtitle && (
                          <div className="small">
                            <span className="fw-semibold text-muted">Subheading:</span> {sub.subtitle}
                          </div>
                        )}
                        {sub.description && (
                          <div className="small">
                            <span className="fw-semibold text-muted">Description:</span> {sub.description}
                          </div>
                        )}
                        {sub.buttonText && (
                          <div className="small">
                            <span className="fw-semibold text-muted">Button Label:</span> {sub.buttonText}
                          </div>
                        )}
                        {sub.image && (
                          <div className="small d-flex align-items-center gap-2 mt-1">
                            <span className="fw-semibold text-muted">Image:</span>
                            <img
                              src={sub.image}
                              alt=""
                              className="rounded border"
                              style={{ width: 48, height: 28, objectFit: "cover" }}
                            />
                            <a
                              href={sub.image}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary small d-inline-flex align-items-center gap-1"
                            >
                              View URL <IconExternalLink size={10} />
                            </a>
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      {sub.status === "approved" ? (
                        <span className="badge bg-success-lt text-success">Approved & Live</span>
                      ) : (
                        <span className="badge bg-warning-lt text-warning">Pending Review</span>
                      )}
                    </td>
                    <td className="text-end">
                      {sub.status === "draft" && (
                        <div className="d-flex gap-1 justify-content-end">
                          <button
                            className="btn btn-sm btn-success d-inline-flex align-items-center gap-1"
                            onClick={() => handleApproveSubmission(sub.id)}
                          >
                            <IconCheck size={12} /> Approve
                          </button>
                          <button
                            className="btn btn-sm btn-danger d-inline-flex align-items-center gap-1"
                            onClick={() => handleRejectSubmission(sub.id)}
                          >
                            <IconTrash size={12} /> Reject
                          </button>
                        </div>
                      )}
                      {sub.status === "approved" && (
                        <button
                          className="btn btn-sm btn-ghost-danger"
                          title="Delete Record"
                          onClick={() => handleRejectSubmission(sub.id)}
                        >
                          <IconTrash size={14} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Modal>
    </div>
  );
}
