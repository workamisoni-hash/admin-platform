"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/ui/PageHeader";
import DataTable, { Column } from "@/components/ui/DataTable";
import StatusBadge from "@/components/ui/StatusBadge";
import Modal from "@/components/ui/Modal";
import MediaSelector from "@/components/builder/MediaSelector";
import {
  IconPlus,
  IconEdit,
  IconTrash,
  IconMail,
  IconShield,
  IconLayoutGrid,
  IconList,
  IconCircleCheck,
  IconLock,
  IconUser,
  IconCalendar,
  IconClock,
} from "@tabler/icons-react";

interface User {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  status: string;
  lastLoginAt: string | null;
  createdAt: string;
  role: { id: string; name: string; slug: string } | null;
}

// Utility to generate a consistent color gradient based on the username
function getAvatarGradient(name: string) {
  const colors = [
    { start: "#206bc4", end: "#4299e1" }, // Blue
    { start: "#2fb344", end: "#4dd865" }, // Green
    { start: "#f59e0b", end: "#fbbf24" }, // Yellow/Orange
    { start: "#d6336c", end: "#f43f5e" }, // Pink
    { start: "#74c0fc", end: "#a5d8ff" }, // Cyan
    { start: "#ae3ec9", end: "#c084fc" }, // Purple
  ];
  let sum = 0;
  for (let i = 0; i < name.length; i++) {
    sum += name.charCodeAt(i);
  }
  return colors[sum % colors.length];
}

export default function UsersPage() {
  const [data, setData] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [viewMode, setViewMode] = useState<"table" | "grid">("grid");
  const [modal, setModal] = useState<"create" | "edit" | null>(null);
  const [selected, setSelected] = useState<User | null>(null);
  const [form, setForm] = useState({ name: "", email: "", password: "", roleId: "", status: "active", avatar: "" });
  const [saving, setSaving] = useState(false);
  const [roles, setRoles] = useState<any[]>([]);

  // Stats
  const totalActive = data.filter((u) => u.status === "active").length;
  const totalInactive = data.filter((u) => u.status === "inactive").length;

  async function load(p = page, q = search, rf = roleFilter, sf = statusFilter) {
    setLoading(true);
    const params = new URLSearchParams({
      page: String(p),
      limit: "20",
      q,
      ...(rf ? { roleId: rf } : {}),
      ...(sf ? { status: sf } : {}),
    });
    try {
      const res = await fetch(`/api/admin/users?${params}`);
      const d = await res.json();
      if (d.success) {
        setData(d.data.data);
        setTotal(d.data.pagination.total);
      }
    } catch (e) {
      console.error("Error loading users:", e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [page, roleFilter, statusFilter]);

  useEffect(() => {
    fetch("/api/admin/roles?limit=100")
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setRoles(d.data.data);
      });
  }, []);

  async function handleSave() {
    if (!form.name || (!selected && (!form.email || !form.password))) {
      alert("Please fill in all required fields.");
      return;
    }

    setSaving(true);
    const url = selected ? `/api/admin/users/${selected.id}` : "/api/admin/users";
    const method = selected ? "PATCH" : "POST";
    const body = selected
      ? { name: form.name, roleId: form.roleId || null, status: form.status, avatar: form.avatar || null }
      : { ...form, avatar: form.avatar || null };

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const d = await res.json();
      setSaving(false);
      if (d.success) {
        setModal(null);
        load();
      } else {
        alert(d.message);
      }
    } catch (e) {
      setSaving(false);
      alert("An error occurred while saving user");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this user? This action cannot be undone.")) return;
    try {
      const res = await fetch(`/api/admin/users/${id}`, { method: "DELETE" });
      const d = await res.json();
      if (d.success) {
        load();
      } else {
        alert(d.message || "Failed to delete user");
      }
    } catch (e) {
      alert("An error occurred while deleting user");
    }
  }

  const columns: Column<User>[] = [
    {
      key: "name",
      label: "User Profile",
      render: (r) => {
        const grad = getAvatarGradient(r.name);
        const initials = r.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
        return (
          <div className="d-flex align-items-center gap-3">
            {r.avatar ? (
              <img
                src={r.avatar}
                alt={r.name}
                className="rounded-circle border shadow-sm"
                style={{ width: 40, height: 40, objectFit: "cover", flexShrink: 0 }}
              />
            ) : (
              <div
                className="rounded-circle text-white d-flex align-items-center justify-content-center shadow-sm"
                style={{
                  width: 40,
                  height: 40,
                  fontWeight: 600,
                  fontSize: 14,
                  background: `linear-gradient(135deg, ${grad.start} 0%, ${grad.end} 100%)`,
                  textShadow: "0 1px 2px rgba(0,0,0,0.1)",
                  flexShrink: 0,
                }}
              >
                {initials}
              </div>
            )}
            <div>
              <div className="fw-bold text-dark">{r.name}</div>
              <div className="text-muted small d-flex align-items-center gap-1">
                <IconMail size={12} /> {r.email}
              </div>
            </div>
          </div>
        );
      },
    },
    {
      key: "role",
      label: "System Role",
      render: (r) =>
        r.role ? (
          <span className="badge bg-primary-lt text-primary px-3 py-1.5 rounded-pill fw-semibold">
            {r.role.name}
          </span>
        ) : (
          <span className="text-muted small">No role assigned</span>
        ),
    },
    {
      key: "status",
      label: "Status",
      render: (r) => (
        <div className="d-flex align-items-center gap-1.5">
          {r.status === "active" ? (
            <span className="dot dot-success animate-pulse me-1" />
          ) : (
            <span className="dot dot-secondary me-1" />
          )}
          <StatusBadge status={r.status} />
        </div>
      ),
    },
    {
      key: "lastLoginAt",
      label: "Last Activity",
      render: (r) =>
        r.lastLoginAt ? (
          <div className="small text-muted d-flex align-items-center gap-1">
            <IconClock size={12} /> {new Date(r.lastLoginAt).toLocaleString()}
          </div>
        ) : (
          <span className="text-muted small">Never logged in</span>
        ),
    },
    {
      key: "createdAt",
      label: "Date Joined",
      render: (r) => (
        <div className="small text-muted d-flex align-items-center gap-1">
          <IconCalendar size={12} /> {new Date(r.createdAt).toLocaleDateString()}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="User Directory"
        subtitle="Manage access control, platform roles, and authentication status for platform users"
        breadcrumbs={[{ label: "Users" }]}
        actions={
          <button
            className="btn btn-primary d-flex align-items-center gap-1 px-3"
            onClick={() => {
              setSelected(null);
              setForm({ name: "", email: "", password: "", roleId: "", status: "active", avatar: "" });
              setModal("create");
            }}
          >
            <IconPlus size={16} /> Add User
          </button>
        }
      />

      {/* KPI Stats Bar */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-4">
          <div className="card card-sm shadow-sm border-0 bg-white">
            <div className="card-body d-flex align-items-center justify-content-between p-3">
              <div>
                <div className="text-muted small fw-semibold">Total Users</div>
                <h3 className="fw-extrabold mb-0 text-dark mt-1">{total}</h3>
              </div>
              <div className="bg-primary-lt p-2.5 rounded-3 text-primary">
                <IconUser size={20} />
              </div>
            </div>
          </div>
        </div>
        <div className="col-6 col-sm-4">
          <div className="card card-sm shadow-sm border-0 bg-white">
            <div className="card-body d-flex align-items-center justify-content-between p-3">
              <div>
                <div className="text-muted small fw-semibold">Active Users</div>
                <h3 className="fw-extrabold mb-0 text-success mt-1">{totalActive}</h3>
              </div>
              <div className="bg-success-lt p-2.5 rounded-3 text-success">
                <IconCircleCheck size={20} />
              </div>
            </div>
          </div>
        </div>
        <div className="col-6 col-sm-4">
          <div className="card card-sm shadow-sm border-0 bg-white">
            <div className="card-body d-flex align-items-center justify-content-between p-3">
              <div>
                <div className="text-muted small fw-semibold">Inactive Users</div>
                <h3 className="fw-extrabold mb-0 text-secondary mt-1">{totalInactive}</h3>
              </div>
              <div className="bg-secondary-lt p-2.5 rounded-3 text-secondary">
                <IconLock size={20} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="card border-0 shadow-sm">
        <div className="card-body p-4">
          {/* Controls Bar */}
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
            <div className="d-flex flex-wrap gap-2 align-items-center">
              {/* Search Bar */}
              <div className="input-group input-group-flat" style={{ width: 260 }}>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Search by name, email..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                    load(1, e.target.value, roleFilter, statusFilter);
                  }}
                />
              </div>

              {/* Role Filter */}
              <select
                className="form-select form-select-sm"
                style={{ width: 150 }}
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  setPage(1);
                  load(1, search, e.target.value, statusFilter);
                }}
              >
                <option value="">All Roles</option>
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>

              {/* Status Filter */}
              <select
                className="form-select form-select-sm"
                style={{ width: 130 }}
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                  load(1, search, roleFilter, e.target.value);
                }}
              >
                <option value="">All Statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            {/* Layout Toggle Buttons */}
            <div className="btn-group">
              <button
                className={`btn btn-sm ${viewMode === "grid" ? "btn-primary active" : "btn-outline-secondary"}`}
                onClick={() => setViewMode("grid")}
                title="Grid View"
              >
                <IconLayoutGrid size={16} />
              </button>
              <button
                className={`btn btn-sm ${viewMode === "table" ? "btn-primary active" : "btn-outline-secondary"}`}
                onClick={() => setViewMode("table")}
                title="Table List View"
              >
                <IconList size={16} />
              </button>
            </div>
          </div>

          {/* Table View Layout */}
          {viewMode === "table" && (
            <DataTable
              columns={columns}
              data={data}
              total={total}
              page={page}
              limit={20}
              loading={loading}
              onPageChange={setPage}
              actions={(row) => (
                <div className="d-flex gap-1 justify-content-end">
                  <button
                    className="btn btn-sm btn-ghost-primary"
                    title="Edit User Info"
                    onClick={() => {
                      setSelected(row);
                      setForm({
                        name: row.name,
                        email: row.email,
                        password: "",
                        roleId: row.role?.id ?? "",
                        status: row.status,
                        avatar: row.avatar ?? "",
                      });
                      setModal("edit");
                    }}
                  >
                    <IconEdit size={14} />
                  </button>
                  <button
                    className="btn btn-sm btn-ghost-danger"
                    title="Remove User"
                    onClick={() => handleDelete(row.id)}
                  >
                    <IconTrash size={14} />
                  </button>
                </div>
              )}
            />
          )}

          {/* Grid Cards Layout */}
          {viewMode === "grid" && (
            <div>
              {loading ? (
                <div className="text-center py-5 text-muted">
                  <span className="spinner-border spinner-border-sm me-2" />
                  Loading user directory...
                </div>
              ) : data.length === 0 ? (
                <div className="text-center py-5 text-muted">No users found.</div>
              ) : (
                <div className="row g-3">
                  {data.map((user) => {
                    const grad = getAvatarGradient(user.name);
                    const initials = user.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase()
                      .slice(0, 2);

                    return (
                      <div key={user.id} className="col-12 col-md-6 col-lg-4 col-xl-3 animate-fade-in">
                        <div className="card h-100 border-0 bg-light-lt shadow-sm user-grid-card hover-glow">
                          <div className="card-body p-4 text-center d-flex flex-column">
                            {/* Card Header status */}
                            <div className="d-flex justify-content-between align-items-center mb-3">
                              <span className="small text-muted">
                                {user.role ? (
                                  <span className="badge bg-primary-lt text-primary px-2 py-1 rounded">
                                    {user.role.name}
                                  </span>
                                ) : (
                                  <span className="text-secondary small">Member</span>
                                )}
                              </span>
                              <div className="d-flex align-items-center gap-1">
                                {user.status === "active" ? (
                                  <span className="dot dot-success animate-pulse me-1" />
                                ) : (
                                  <span className="dot dot-secondary me-1" />
                                )}
                                <span className="small fw-semibold" style={{ textTransform: "capitalize" }}>
                                  {user.status}
                                </span>
                              </div>
                            </div>

                            {/* Avatar image or initials */}
                            {user.avatar ? (
                              <img
                                src={user.avatar}
                                alt={user.name}
                                className="rounded-circle shadow mx-auto mb-3 border border-white"
                                style={{ width: 64, height: 64, objectFit: "cover" }}
                              />
                            ) : (
                              <div
                                className="rounded-circle text-white d-flex align-items-center justify-content-center shadow mx-auto mb-3"
                                style={{
                                  width: 64,
                                  height: 64,
                                  fontWeight: 700,
                                  fontSize: 22,
                                  background: `linear-gradient(135deg, ${grad.start} 0%, ${grad.end} 100%)`,
                                  textShadow: "0 2px 4px rgba(0,0,0,0.15)",
                                }}
                              >
                                {initials}
                              </div>
                            )}

                            <h4 className="fw-bold mb-1 text-dark text-truncate" style={{ fontSize: 16 }}>
                              {user.name}
                            </h4>
                            <p className="text-muted small mb-3 text-truncate">
                              <IconMail size={12} className="me-1" /> {user.email}
                            </p>

                            <hr className="my-3 border-secondary-lt" />

                            <div className="flex-grow-1 text-start small mb-3">
                              <div className="text-muted d-flex justify-content-between mb-1">
                                <span>Activity:</span>
                                <span className="fw-semibold text-dark">
                                  {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleDateString() : "Never"}
                                </span>
                              </div>
                              <div className="text-muted d-flex justify-content-between">
                                <span>Joined:</span>
                                <span className="fw-semibold text-dark">
                                  {new Date(user.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                            </div>

                            {/* Quick Action Footer */}
                            <div className="d-flex gap-1 mt-auto">
                              <button
                                className="btn btn-outline-primary btn-sm flex-fill d-flex align-items-center justify-content-center gap-1"
                                onClick={() => {
                                  setSelected(user);
                                  setForm({
                                    name: user.name,
                                    email: user.email,
                                    password: "",
                                    roleId: user.role?.id ?? "",
                                    status: user.status,
                                    avatar: user.avatar ?? "",
                                  });
                                  setModal("edit");
                                }}
                              >
                                <IconEdit size={12} /> Edit
                              </button>
                              <button
                                className="btn btn-outline-danger btn-sm"
                                onClick={() => handleDelete(user.id)}
                                title="Remove User"
                              >
                                <IconTrash size={12} />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Simple Pagination info for Grid View */}
              {total > 20 && (
                <div className="d-flex align-items-center justify-content-between mt-4 border-top pt-3">
                  <div className="text-muted small">
                    Showing {(page - 1) * 20 + 1}–{Math.min(page * 20, total)} of {total} users
                  </div>
                  <div className="d-flex gap-1">
                    <button
                      className="btn btn-sm btn-outline-secondary"
                      disabled={page <= 1}
                      onClick={() => setPage(page - 1)}
                    >
                      Prev
                    </button>
                    <button
                      className="btn btn-sm btn-outline-secondary"
                      disabled={page * 20 >= total}
                      onClick={() => setPage(page + 1)}
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal
        open={!!modal}
        onClose={() => setModal(null)}
        title={modal === "edit" ? "Modify User Account" : "Add Platform Member"}
        footer={
          <>
            <button className="btn btn-ghost-secondary" onClick={() => setModal(null)}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving && <span className="spinner-border spinner-border-sm me-1" />}
              {modal === "edit" ? "Save Changes" : "Create Account"}
            </button>
          </>
        }
      >
        <div className="row g-3">
          <div className="col-12">
            <label className="form-label fw-semibold">Full Name *</label>
            <input
              className="form-control"
              placeholder="e.g. John Doe"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          {modal === "create" && (
            <div className="col-12">
              <label className="form-label fw-semibold">Email Address *</label>
              <input
                className="form-control"
                type="email"
                placeholder="johndoe@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
          )}

          {modal === "create" && (
            <div className="col-12">
              <label className="form-label fw-semibold">Temporary Password *</label>
              <div className="input-group input-group-flat">
                <input
                  className="form-control"
                  type="password"
                  placeholder="Min 6 characters..."
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </div>
            </div>
          )}

          <div className="col-6">
            <label className="form-label fw-semibold">System Role</label>
            <select
              className="form-select"
              value={form.roleId}
              onChange={(e) => setForm({ ...form, roleId: e.target.value })}
            >
              <option value="">No specific role</option>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          <div className="col-6">
            <label className="form-label fw-semibold">Account Status</label>
            <select
              className="form-select"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive (Suspended)</option>
            </select>
          </div>

          <div className="col-12 mt-2">
            <MediaSelector
              label="User Avatar Profile Image"
              accept="image"
              value={form.avatar}
              onChange={(url) => setForm({ ...form, avatar: url })}
            />
          </div>
        </div>
      </Modal>

      <style jsx global>{`
        .user-grid-card {
          transition: all 0.3s ease;
          border-radius: 12px;
          border: 1px solid rgba(0, 0, 0, 0.05) !important;
        }
        .user-grid-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 20px rgba(0, 0, 0, 0.08) !important;
        }
        .bg-light-lt {
          background-color: #f8fafc !important;
        }
        .dot {
          display: inline-block;
          width: 7px;
          height: 7px;
          border-radius: 50%;
        }
        .dot-success {
          background-color: #2fb344;
        }
        .dot-secondary {
          background-color: #656d77;
        }
        .animate-pulse {
          animation: pulse 2.5s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: .4; }
        }
      `}</style>
    </div>
  );
}
