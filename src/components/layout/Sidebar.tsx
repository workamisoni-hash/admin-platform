"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconDashboard, IconWorld, IconFileText, IconMenu2,
  IconForms, IconUsers, IconShieldLock, IconGlobe,
  IconPhoto, IconChartBar, IconBell, IconSearch,
  IconBriefcase, IconClipboardList, IconSettings,
  IconBuildingSkyscraper, IconChevronDown, IconChevronRight,
} from "@tabler/icons-react";
import { useState } from "react";

const NAV = [
  { label: "Dashboard", href: "/admin", icon: IconDashboard },
  { label: "Websites", href: "/admin/websites", icon: IconWorld },
  {
    label: "Content",
    icon: IconFileText,
    children: [
      { label: "Pages", href: "/admin/pages" },
      { label: "Menus", href: "/admin/menus" },
      { label: "Forms", href: "/admin/forms" },
      { label: "Media", href: "/admin/media" },
      { label: "Guest Links", href: "/admin/guest-links" },
    ],
  },
  { label: "CRM / Leads", href: "/admin/crm", icon: IconClipboardList },
  { label: "HR / Careers", href: "/admin/hr", icon: IconBriefcase },
  { label: "Domains", href: "/admin/domains", icon: IconGlobe },
  { label: "Analytics", href: "/admin/analytics", icon: IconChartBar },
  { label: "SEO", href: "/admin/seo", icon: IconSearch },
  { label: "Notifications", href: "/admin/notifications", icon: IconBell },
  {
    label: "Access Control",
    icon: IconShieldLock,
    children: [
      { label: "Users", href: "/admin/users" },
      { label: "Roles", href: "/admin/roles" },
    ],
  },
  { label: "Audit Logs", href: "/admin/audit-logs", icon: IconClipboardList },
  { label: "Settings", href: "/admin/settings", icon: IconSettings },
];

interface SidebarProps {
  dark?: boolean;
}

export default function Sidebar({ dark }: SidebarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState<string[]>([]);

  function toggle(label: string) {
    setOpen((prev) =>
      prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label]
    );
  }

  function isActive(href: string) {
    return pathname === href || (href !== "/admin" && pathname.startsWith(href));
  }

  return (
    <aside className={`sidebar${dark ? " sidebar-dark" : ""}`}>
      <div className="p-3 border-bottom d-flex align-items-center gap-2">
        <IconBuildingSkyscraper size={28} className="text-primary" />
        <div>
          <div className="fw-bold" style={{ fontSize: 14 }}>Enterprise Admin</div>
          <div className="text-muted" style={{ fontSize: 11 }}>Multi-Tenant Platform</div>
        </div>
      </div>
      <nav className="p-2">
        {NAV.map((item) => {
          if (item.children) {
            const isExpanded = open.includes(item.label) ||
              item.children.some((c) => isActive(c.href));
            return (
              <div key={item.label}>
                <button
                  className={`btn btn-ghost-secondary w-100 text-start d-flex align-items-center gap-2 mb-1 px-2 py-2`}
                  style={{ fontSize: 13, borderRadius: 6 }}
                  onClick={() => toggle(item.label)}
                >
                  <item.icon size={16} />
                  <span className="flex-fill">{item.label}</span>
                  {isExpanded ? <IconChevronDown size={14} /> : <IconChevronRight size={14} />}
                </button>
                {isExpanded && (
                  <div className="ms-3 ps-2 border-start mb-1">
                    {item.children.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        className={`d-block px-2 py-1 rounded text-decoration-none mb-1 ${
                          isActive(child.href)
                            ? "bg-primary text-white"
                            : "text-secondary"
                        }`}
                        style={{ fontSize: 13 }}
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          }
          return (
            <Link
              key={item.href}
              href={item.href!}
              className={`d-flex align-items-center gap-2 px-2 py-2 rounded text-decoration-none mb-1 ${
                isActive(item.href!)
                  ? "bg-primary text-white"
                  : "text-secondary"
              }`}
              style={{ fontSize: 13 }}
            >
              <item.icon size={16} />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
