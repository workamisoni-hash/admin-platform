"use client";

import { useState, useEffect } from "react";
import Sidebar from "@/components/layout/Sidebar";
import Navbar from "@/components/layout/Navbar";

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    if (saved === "dark") setDark(true);
  }, []);

  function toggleDark() {
    const next = !dark;
    setDark(next);
    localStorage.setItem("theme", next ? "dark" : "light");
    document.documentElement.setAttribute("data-bs-theme", next ? "dark" : "light");
  }

  return (
    <div className={dark ? "bg-dark text-light" : ""} style={{ minHeight: "100vh" }}>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="d-md-none"
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 1029 }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className={`sidebar${dark ? " sidebar-dark" : ""}${sidebarOpen ? " show" : ""}`}>
        <Sidebar dark={dark} />
      </div>

      <Navbar
        dark={dark}
        onToggleDark={toggleDark}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
      />

      <main className="page-body">
        {children}
      </main>
    </div>
  );
}
