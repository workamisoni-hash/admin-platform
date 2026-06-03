"use client";

import { useSession, signOut } from "next-auth/react";
import { useState, useEffect } from "react";
import {
  IconBell, IconSun, IconMoon, IconUser, IconLogout,
  IconSettings, IconMenu2, IconX,
} from "@tabler/icons-react";

interface NavbarProps {
  dark: boolean;
  onToggleDark: () => void;
  onToggleSidebar: () => void;
}

export default function Navbar({ dark, onToggleDark, onToggleSidebar }: NavbarProps) {
  const { data: session } = useSession();
  const [notifOpen, setNotifOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    fetch("/api/admin/notifications?limit=5")
      .then(async (r) => {
        const text = await r.text();
        if (!text) return { success: false };
        try { return JSON.parse(text); } catch { return { success: false }; }
      })
      .then((d) => {
        if (d.success) {
          setNotifications(d.data?.data ?? []);
          setUnread(d.data?.data?.filter((n: any) => !n.read).length ?? 0);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <header
      className={`navbar navbar-expand-md${dark ? " navbar-dark bg-dark" : " bg-white"} border-bottom`}
      style={{ position: "fixed", top: 0, right: 0, left: "15rem", zIndex: 1020, height: "3.5rem" }}
    >
      <div className="container-fluid px-3">
        <button
          className="btn btn-ghost-secondary d-md-none me-2"
          onClick={onToggleSidebar}
        >
          <IconMenu2 size={20} />
        </button>

        <div className="flex-fill" />

        {/* Dark mode toggle */}
        <button
          className="btn btn-ghost-secondary me-1"
          onClick={onToggleDark}
          title={dark ? "Light mode" : "Dark mode"}
        >
          {dark ? <IconSun size={18} /> : <IconMoon size={18} />}
        </button>

        {/* Notifications */}
        <div className="dropdown me-1">
          <button
            className="btn btn-ghost-secondary position-relative"
            onClick={() => { setNotifOpen(!notifOpen); setUserOpen(false); }}
          >
            <IconBell size={18} />
            {unread > 0 && (
              <span className="badge bg-danger badge-notification"
                style={{ position: "absolute", top: 4, right: 4, fontSize: 9, padding: "2px 4px" }}>
                {unread}
              </span>
            )}
          </button>
          {notifOpen && (
            <div className="dropdown-menu dropdown-menu-end show shadow"
              style={{ width: 320, right: 0, top: "100%", position: "absolute" }}>
              <div className="dropdown-header d-flex justify-content-between align-items-center">
                <span className="fw-bold">Notifications</span>
                <button className="btn btn-sm btn-ghost-secondary p-0" onClick={() => setNotifOpen(false)}>
                  <IconX size={14} />
                </button>
              </div>
              {notifications.length === 0 ? (
                <div className="dropdown-item text-muted text-center py-3">No notifications</div>
              ) : (
                notifications.map((n) => (
                  <div key={n.id} className={`dropdown-item py-2 ${!n.read ? "bg-blue-50" : ""}`}>
                    <div className="fw-semibold" style={{ fontSize: 13 }}>{n.title}</div>
                    <div className="text-muted" style={{ fontSize: 12 }}>{n.message}</div>
                  </div>
                ))
              )}
              <div className="dropdown-divider" />
              <a href="/admin/notifications" className="dropdown-item text-center text-primary" style={{ fontSize: 13 }}>
                View all notifications
              </a>
            </div>
          )}
        </div>

        {/* User menu */}
        <div className="dropdown">
          <button
            className="btn btn-ghost-secondary d-flex align-items-center gap-2"
            onClick={() => { setUserOpen(!userOpen); setNotifOpen(false); }}
          >
            <span className="avatar avatar-sm bg-primary text-white rounded-circle d-flex align-items-center justify-content-center"
              style={{ width: 30, height: 30, fontSize: 13 }}>
              {session?.user?.name?.[0]?.toUpperCase() ?? "A"}
            </span>
            <span className="d-none d-md-inline" style={{ fontSize: 13 }}>
              {session?.user?.name ?? "Admin"}
            </span>
          </button>
          {userOpen && (
            <div className="dropdown-menu dropdown-menu-end show shadow"
              style={{ right: 0, top: "100%", position: "absolute", minWidth: 180 }}>
              <div className="dropdown-header">
                <div className="fw-bold">{session?.user?.name}</div>
                <div className="text-muted" style={{ fontSize: 12 }}>{session?.user?.email}</div>
              </div>
              <div className="dropdown-divider" />
              <a href="/admin/settings" className="dropdown-item d-flex align-items-center gap-2">
                <IconSettings size={15} /> Settings
              </a>
              <button
                className="dropdown-item d-flex align-items-center gap-2 text-danger"
                onClick={() => signOut({ callbackUrl: "/login" })}
              >
                <IconLogout size={15} /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
