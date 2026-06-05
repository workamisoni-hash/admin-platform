"use client";

import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { WebsiteBranding, MenuItem } from "@/types/content";
import Link from "next/link";
import "@/styles/site-premium.css";
import useScrollReveal from "@/hooks/useScrollReveal";

// LeonsLogo component removed - using brand PNG image instead

const leonsHeaderMenuItems = [
  { id: "li-home", label: "Home", url: "/site/leons-integration" },
  {
    id: "li-products-solutions",
    label: "Products & Solutions",
    url: "#",
    isMega: true,
    children: [
      {
        id: "lic-control-cards",
        label: "Control Cards",
        children: [
          { id: "lip-bldc-fan", label: "BLDC Ceiling Fan Driver Card", url: "/site/leons-integration/products/bldc-fan-driver" },
          { id: "lip-fluid-dispenser", label: "Fluid Dispenser Control Card", url: "/site/leons-integration/products/fluid-dispenser-control" },
          { id: "lip-mppt-charge", label: "MPPT Charge Controller", url: "/site/leons-integration/products/mppt-charge-controller" }
        ]
      },
      {
        id: "lic-smart-energy",
        label: "Smart Energy",
        children: [
          { id: "lip-single-phase", label: "Single Phase Energy Meter (1-Ø)", url: "/site/leons-integration/products/single-phase-meter" },
          { id: "lip-three-phase", label: "Three Phase Energy Meter (3-Ø)", url: "/site/leons-integration/products/three-phase-meter" }
        ]
      },
      {
        id: "lic-iot-modules",
        label: "IoT & IIoT Modules",
        children: [
          {
            id: "lic-sub-bluetooth",
            label: "Bluetooth Modules",
            children: [
              { id: "lip-1t01", label: "1T01", url: "/site/leons-integration/products/bluetooth-1t01" },
              { id: "lip-1t02", label: "1T02", url: "/site/leons-integration/products/bluetooth-1t02" },
              { id: "lip-1n01", label: "1N01", url: "/site/leons-integration/products/bluetooth-1n01" },
              { id: "lip-1t06", label: "1T06", url: "/site/leons-integration/products/bluetooth-1t06" },
              { id: "lip-1t07", label: "1T07", url: "/site/leons-integration/products/bluetooth-1t07" },
              { id: "lip-1t08", label: "1T08", url: "/site/leons-integration/products/bluetooth-1t08" },
              { id: "lip-1r01", label: "1R01", url: "/site/leons-integration/products/bluetooth-1r01" }
            ]
          },
          {
            id: "lic-sub-gsm",
            label: "GSM / GPS Modules",
            children: [
              { id: "lip-sim800c", label: "SIM800C Module", url: "/site/leons-integration/products/gsm-sim800c" },
              { id: "lip-sim868", label: "SIM868 Module", url: "/site/leons-integration/products/gsm-sim868" },
              { id: "lip-gsm206c", label: "GSM-206C Module", url: "/site/leons-integration/products/gsm-gsm206c" },
              { id: "lip-lync-l208c", label: "Lync L208C Module", url: "/site/leons-integration/products/gsm-lync-l208c" }
            ]
          },
          {
            id: "lic-sub-wifi",
            label: "Wi-Fi Modules",
            children: [
              { id: "lip-smwt1e", label: "SMWT-1E", url: "/site/leons-integration/products/wifi-smwt-1e" },
              { id: "lip-esp8266", label: "ESP8266", url: "/site/leons-integration/products/wifi-esp8266" },
              { id: "lip-esp32", label: "ESP32", url: "/site/leons-integration/products/wifi-esp32" }
            ]
          }
        ]
      },
      {
        id: "lic-renewable-solutions",
        label: "Renewable Energy Solutions",
        children: [
          { id: "lip-solar-systems", label: "Solar Energy Systems", url: "/site/leons-integration/products/solar-systems" },
          { id: "lip-mppt-ctrl", label: "MPPT Controllers", url: "/site/leons-integration/products/mppt-controllers" },
          { id: "lip-smart-monitoring", label: "Smart Energy Monitoring", url: "/site/leons-integration/products/smart-monitoring" },
          { id: "lip-renewable-auto", label: "Renewable Energy Automation", url: "/site/leons-integration/products/renewable-automation" }
        ]
      },
      {
        id: "lic-lighting-solutions",
        label: "Lighting Solutions",
        children: [
          { id: "lip-smart-lighting", label: "Smart Lighting Controllers", url: "/site/leons-integration/products/smart-lighting" },
          { id: "lip-industrial-lighting", label: "Industrial Lighting Solutions", url: "/site/leons-integration/products/industrial-lighting" },
          { id: "lip-energy-eff-lighting", label: "Energy Efficient Lighting Systems", url: "/site/leons-integration/products/energy-efficient-lighting" }
        ]
      },
      {
        id: "lic-thermal-printing",
        label: "Thermal Printing Solutions",
        children: [
          { id: "lip-bluetooth-printer", label: "2\" Bluetooth Thermal Printer", url: "/site/leons-integration/products/bluetooth-printer" },
          { id: "lip-panel-printer", label: "2\" Panel Mount Thermal Printer", url: "/site/leons-integration/products/panel-mount-printer" }
        ]
      }
    ]
  },
  {
    id: "li-industries",
    label: "Industries We Serve",
    url: "#",
    children: [
      { id: "lii-1", label: "Fuel Dispensing & Petroleum", url: "/site/leons-integration/industries/fuel-dispensing-petroleum" },
      { id: "lii-2", label: "Renewable Energy", url: "/site/leons-integration/industries/renewable-energy" },
      { id: "lii-3", label: "Smart Metering", url: "/site/leons-integration/industries/smart-metering" },
      { id: "lii-4", label: "Industrial Automation", url: "/site/leons-integration/industries/industrial-automation" },
      { id: "lii-5", label: "Banking & Financial Inclusion", url: "/site/leons-integration/industries/banking-financial-inclusion" },
      { id: "lii-6", label: "Retail Automation", url: "/site/leons-integration/industries/retail-automation" },
      { id: "lii-7", label: "Dairy Automation", url: "/site/leons-integration/industries/dairy-automation" },
      { id: "lii-8", label: "Smart Cities & IoT", url: "/site/leons-integration/industries/smart-cities-iot" },
      { id: "lii-9", label: "Manufacturing Industries", url: "/site/leons-integration/industries/manufacturing" },
      { id: "lii-10", label: "EV Charging Infrastructure", url: "/site/leons-integration/industries/ev-charging" }
    ]
  },
  {
    id: "li-core-services",
    label: "Core Services",
    url: "#",
    children: [
      { id: "lis-1", label: "PCB Design", url: "/site/leons-integration/pcb-design" },
      { id: "lis-2", label: "Electronic Manufacturing", url: "/site/leons-integration/electronic-manufacturing" },
      { id: "lis-3", label: "Design & Engineering", url: "/site/leons-integration/design-engineering" },
      { id: "lis-4", label: "Rapid Prototyping", url: "/site/leons-integration/rapid-prototyping" },
      { id: "lis-5", label: "New Product Introduction (NPI)", url: "/site/leons-integration/new-product-introduction" },
      { id: "lis-6", label: "Value Engineering", url: "/site/leons-integration/value-engineering" },
      { id: "lis-7", label: "Supply Chain Management", url: "/site/leons-integration/supply-chain-management" },
      { id: "lis-8", label: "Industrial Automation", url: "/site/leons-integration/industrial-automation" },
      { id: "lis-9", label: "Product Design", url: "/site/leons-integration/product-design" }
    ]
  },
  { id: "li-about", label: "About", url: "/site/leons-integration/about" },
  { id: "li-blog", label: "Blog", url: "/site/leons-integration/blog" },
  { id: "li-contact", label: "Contact", url: "/site/leons-integration/contact" },
];

interface SiteShellProps {
  website: { id: string; name: string; slug: string; theme?: string };
  branding: WebsiteBranding | null;
  menus: { id: string; type: string; name: string; items: MenuItem[] }[];
  children: React.ReactNode;
}

export default function SiteShell({ website, branding, menus, children }: SiteShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);

  useScrollReveal();

  const headerMenu = menus.find((m) => m.type === "header");
  const footerMenus = menus.filter((m) => m.type === "footer");

  const primary = branding?.primaryColor ?? "#1a1a2e";
  const accent = branding?.accentColor ?? "#e94560";
  const fontHeading = branding?.fontHeading ?? "Inter";
  const fontBody = branding?.fontBody ?? "Inter";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  const hexToRgb = (hex: string): string => {
    const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
    const fullHex = hex.replace(shorthandRegex, (_, r, g, b) => r + r + g + g + b + b);
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(fullHex);
    return result
      ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`
      : "32, 107, 196";
  };

  const isDarkColor = (color: string): boolean => {
    if (!color) return false;
    const hex = color.replace("#", "");
    if (hex.length === 6) {
      const r = parseInt(hex.substring(0, 2), 16);
      const g = parseInt(hex.substring(2, 4), 16);
      const b = parseInt(hex.substring(4, 6), 16);
      const yiq = (r * 299 + g * 587 + b * 114) / 1000;
      return yiq < 128;
    }
    if (color.startsWith("rgba") || color.startsWith("rgb")) {
      const parts = color.match(/\d+/g);
      if (parts && parts.length >= 3) {
        const r = parseInt(parts[0]);
        const g = parseInt(parts[1]);
        const b = parseInt(parts[2]);
        const yiq = (r * 299 + g * 587 + b * 114) / 1000;
        return yiq < 128;
      }
    }
    return false;
  };

  const isHomepage = pathname === `/site/${website.slug}` || pathname === `/site/${website.slug}/`;

  const isHeaderTransparent = isHomepage && website.slug !== "crudex-controls" && website.slug !== "leons-integration";

  const isHeaderDark = website.slug === "leons-integration" ? false : isDarkColor(branding?.headerBg ?? "#ffffff");

  const activeHeaderTextColor = website.slug === "leons-integration"
    ? "#1e293b"
    : (scrolled || !isHeaderTransparent
        ? (isHeaderDark ? "#f8fafc" : "#1e293b")
        : "#ffffff");

  const activeHeaderHoverColor = website.slug === "crudex-controls" ? "#f9580e" : accent;

  const primaryRgb = hexToRgb(primary);
  const accentRgb = hexToRgb(accent);

  const googleFonts =
    fontHeading !== "Inter" || fontBody !== "Inter"
      ? `https://fonts.googleapis.com/css2?family=${encodeURIComponent(fontHeading)}:wght@300;400;600;700;800&family=${encodeURIComponent(fontBody)}:wght@400;500;600&display=swap`
      : "https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap";

  const cssVars = `
    :root {
      --sp: ${primary};
      --sp-rgb: ${primaryRgb};
      --sa: ${accent};
      --sa-rgb: ${accentRgb};
      --sf: '${fontHeading}', sans-serif;
      --sb: '${fontBody}', sans-serif;
      --hlc: ${activeHeaderTextColor};
      --hlhc: ${activeHeaderHoverColor};
    }
    *, *::before, *::after { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body { font-family: var(--sb); margin: 0; -webkit-font-smoothing: antialiased; }
    h1,h2,h3,h4,h5,h6 { font-family: var(--sf); }
    .site-btn-primary {
      background: var(--sp); color: #fff; border: 2px solid var(--sp);
      padding: 10px 28px; border-radius: 6px; font-weight: 600; font-size: 14px;
      cursor: pointer; text-decoration: none; display: inline-block;
      transition: all 0.25s; letter-spacing: 0.3px;
    }
    .site-btn-primary:hover { background: transparent; color: var(--sp); }
    .site-btn-outline {
      background: transparent; color: var(--sp); border: 2px solid var(--sp);
      padding: 10px 28px; border-radius: 6px; font-weight: 600; font-size: 14px;
      cursor: pointer; text-decoration: none; display: inline-block;
      transition: all 0.25s;
    }
    .site-btn-outline:hover { background: var(--sp); color: #fff; }
    .site-btn-accent {
      background: var(--sa); color: #fff; border: 2px solid var(--sa);
      padding: 10px 28px; border-radius: 6px; font-weight: 600; font-size: 14px;
      cursor: pointer; text-decoration: none; display: inline-block;
      transition: all 0.25s;
    }
    .site-btn-accent:hover { opacity: 0.88; transform: translateY(-1px); }
    .site-text-primary { color: var(--sp) !important; }
    .site-bg-primary { background: var(--sp) !important; }
    .site-accent { color: var(--sa) !important; }
    @keyframes fadeInUp {
      from { opacity: 0; transform: translateY(24px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    .anim-fadeInUp { animation: fadeInUp 0.7s ease both; }
    .anim-fadeIn { animation: fadeIn 0.5s ease both; }
    .section-label {
      font-size: 12px; font-weight: 700; letter-spacing: 3px;
      text-transform: uppercase; color: var(--sa); margin-bottom: 12px; display: block;
    }
    header a { color: var(--hlc) !important; transition: color 0.25s, background-color 0.25s; }
    header a:hover { color: var(--hlhc) !important; }
    header svg { color: var(--hlc); transition: transform 0.2s, color 0.25s; }
    
    .premium-dropdown a { color: #374151 !important; }
    .premium-dropdown a:hover { color: var(--sp) !important; }
    
    .header-btn {
      background: ${scrolled || !isHomepage ? "var(--sp)" : "#ffffff"};
      color: ${scrolled || !isHomepage ? "#ffffff" : "var(--sp)"} !important;
      border: 2px solid ${scrolled || !isHomepage ? "var(--sp)" : "#ffffff"};
      padding: 8px 22px;
      border-radius: 6px;
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
      text-decoration: none;
      display: inline-block;
      transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.05);
    }
    .header-btn:hover {
      background: transparent;
      color: ${scrolled || !isHomepage ? "var(--sp)" : "#ffffff"} !important;
      border-color: ${scrolled || !isHomepage ? "var(--sp)" : "#ffffff"};
      transform: translateY(-1px);
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.1);
    }

    @keyframes dropdownFadeIn {
      from { opacity: 0; transform: translateX(-50%) translateY(8px) scale(0.95); }
      to { opacity: 1; transform: translateX(-50%) translateY(0) scale(1); }
    }
    .premium-dropdown {
      position: absolute;
      top: calc(100% + 4px);
      left: 50%;
      background: #fff;
      border-radius: 12px;
      padding: 8px 0;
      box-shadow: 0 10px 40px rgba(0,0,0,0.08), 0 2px 10px rgba(0,0,0,0.04);
      border: 1px solid rgba(0,0,0,0.05);
      min-width: 220px;
      z-index: 200;
      transform-origin: top center;
      animation: dropdownFadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
    ${branding?.customCss ?? ""}
  `;

  let socialLinksParsed: Record<string, string> | null = null;
  if (branding?.socialLinks) {
    if (typeof branding.socialLinks === "string") {
      try {
        socialLinksParsed = JSON.parse(branding.socialLinks);
      } catch (e) {
        console.error("Failed to parse social links:", e);
      }
    } else {
      socialLinksParsed = branding.socialLinks as any;
    }
  }

  const whatsapp = socialLinksParsed?.whatsapp ?? null;

  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link rel="stylesheet" href={googleFonts} />
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.6.0/css/all.min.css" integrity="sha512-Kc323vGBEqzTmouAECnVceyQqyqdsSiqLQISBL29aUW4U/M7pSPA/gEUZQqv1cwx4OnYxTxve5UMg5GT6L4JJg==" crossOrigin="anonymous" referrerPolicy="no-referrer" />
      {branding?.faviconUrl && <link rel="icon" href={branding.faviconUrl} />}
      <style dangerouslySetInnerHTML={{ __html: cssVars }} />

      {/* ── HEADER ── */}
      <header style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 1000,
        background: website.slug === "leons-integration"
          ? "#ffffff"
          : (scrolled || !isHeaderTransparent
              ? (branding?.headerBg ?? "#ffffff")
              : "transparent"),
        borderBottom: website.slug === "leons-integration" || scrolled || !isHeaderTransparent ? "1px solid rgba(0,0,0,0.08)" : "1px solid transparent",
        boxShadow: website.slug === "leons-integration" || scrolled || !isHeaderTransparent ? "0 4px 20px rgba(0,0,0,0.08)" : "none",
        transition: "all 0.35s ease",
        backdropFilter: website.slug === "leons-integration" || scrolled || !isHeaderTransparent ? "blur(12px)" : "none",
      }}>
        {/* Top Bar for contact details & quick links */}
        {website.slug === "crudex-controls" && (
          <div style={{
            background: "#111827",
            color: "#d1d5db",
            fontSize: "12px",
            padding: scrolled ? "0px 24px" : "8px 24px",
            height: scrolled ? 0 : 34,
            opacity: scrolled ? 0 : 1,
            overflow: "hidden",
            borderBottom: scrolled ? "none" : "1px solid rgba(255,255,255,0.08)",
            transition: "all 0.35s ease",
          }} className="d-none d-md-block">
            <div style={{ maxWidth: 1280, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", gap: 15, alignItems: "center" }}>
                <span>📞 +91 79 4900 3200</span>
                <span style={{ opacity: 0.3 }}>|</span>
                <span>✉️ info@crudexcontrols.com</span>
              </div>
              <div style={{ display: "flex", gap: 15, alignItems: "center" }}>
                <Link href="/site/crudex-controls/contact" className="crudex-topbar-link">Customer Support</Link>
                <span style={{ opacity: 0.3 }}>|</span>
                <Link href="/site/crudex-controls/about" className="crudex-topbar-link">Download Center</Link>
                <span style={{ opacity: 0.3 }}>|</span>
                <Link href="/site/crudex-controls/contact" className="crudex-topbar-link">Careers</Link>
              </div>
            </div>
          </div>
        )}
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 24px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: scrolled ? 64 : 72, transition: "height 0.35s" }}>

            {/* Logo */}
            <Link href={website.slug === "crudex-controls" ? `/site/${website.slug}#home` : `/site/${website.slug}`}
              style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 10 }}
              onClick={(e) => {
                if (website.slug === "crudex-controls") {
                  const currentPath = window.location.pathname;
                  if (currentPath === `/site/${website.slug}` || currentPath === `/site/${website.slug}/`) {
                    e.preventDefault();
                    const target = document.getElementById("home");
                    if (target) {
                      target.scrollIntoView({ behavior: "smooth" });
                      window.history.pushState(null, "", `/site/${website.slug}#home`);
                    } else {
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }
                  }
                }
              }}>
              {website.slug === "leons-integration" ? (
                <img src="/leons-logo.png" alt="LEONS' Integrations" style={{ height: scrolled ? 36 : 42, maxWidth: 180, objectFit: "contain", transition: "all 0.35s ease" }} />
              ) : branding?.logoUrl ? (
                <img src={branding.logoUrl} alt={branding.logoAlt ?? website.name}
                    style={{
                      height: scrolled ? 36 : 42,
                      maxWidth: 180,
                      objectFit: "contain",
                      transition: "all 0.35s ease",
                      filter: (!scrolled && isHomepage && isHeaderDark) ? "brightness(0) invert(1)" : "none"
                    }} />
              ) : (
                <span style={{ fontFamily: `var(--sf)`, fontWeight: 800, fontSize: 22, color: "var(--hlc)", letterSpacing: -0.5, transition: "color 0.35s" }}>
                    {website.name}
                  </span>
              )}
            </Link>

            {/* Desktop Nav */}
            <nav style={{ display: "flex", alignItems: "center", gap: 4 }} className="d-none d-lg-flex">
              {(website.slug === "leons-integration" ? leonsHeaderMenuItems : (headerMenu?.items ?? [])).map((item) => (
                <DesktopNavItem key={item.id} item={item as any} websiteSlug={website.slug} primary={primary} accent={accent} />
              ))}
            </nav>

            {/* CTA + Hamburger */}
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              {website.slug !== "leons-integration" && (
                <Link href={`/site/${website.slug}/contact`}
                  className="d-none d-lg-inline-block header-btn"
                  style={{ fontSize: 13 }}>
                  Get In Touch
                </Link>
              )}
              
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="d-lg-none"
                style={{ background: "none", border: "none", cursor: "pointer", padding: 8, display: "flex", flexDirection: "column", gap: 5 }}
                aria-label="Toggle menu">
                <span style={{ display: "block", width: 24, height: 2, background: "var(--hlc)", transition: "all 0.3s", transform: mobileOpen ? "rotate(45deg) translate(5px, 5px)" : "none" }} />
                <span style={{ display: "block", width: 24, height: 2, background: "var(--hlc)", transition: "all 0.3s", opacity: mobileOpen ? 0 : 1 }} />
                <span style={{ display: "block", width: 24, height: 2, background: "var(--hlc)", transition: "all 0.3s", transform: mobileOpen ? "rotate(-45deg) translate(5px, -5px)" : "none" }} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ── MOBILE DRAWER ── */}
      <div style={{
        position: "fixed", inset: 0, zIndex: 999,
        background: "rgba(0,0,0,0.5)",
        opacity: mobileOpen ? 1 : 0,
        pointerEvents: mobileOpen ? "auto" : "none",
        transition: "opacity 0.3s",
      }} onClick={() => setMobileOpen(false)} />
      <div style={{
        position: "fixed", top: 0, right: 0, bottom: 0, zIndex: 1001,
        width: "min(320px, 85vw)",
        background: "#fff",
        transform: mobileOpen ? "translateX(0)" : "translateX(100%)",
        transition: "transform 0.35s cubic-bezier(0.4,0,0.2,1)",
        overflowY: "auto",
        boxShadow: "-4px 0 24px rgba(0,0,0,0.12)",
      }}>
        <div style={{ padding: "20px 24px", borderBottom: "1px solid #f0f0f0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          {branding?.logoUrl
            ? <img src={branding.logoUrl} alt={website.name} style={{ height: 32, objectFit: "contain" }} />
            : <span style={{ fontWeight: 800, fontSize: 18, color: primary }}>{website.name}</span>}
          <button onClick={() => setMobileOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 22, color: primary }}>✕</button>
        </div>
        <nav style={{ padding: "16px 0" }}>
          {(website.slug === "leons-integration" ? leonsHeaderMenuItems : (headerMenu?.items ?? [])).map((item) => (
            <MobileNavItem key={item.id} item={item as any} websiteSlug={website.slug} primary={primary}
              expanded={mobileExpanded === item.id}
              onToggle={() => setMobileExpanded(mobileExpanded === item.id ? null : item.id)}
              onClose={() => setMobileOpen(false)} />
          ))}
        </nav>
        {website.slug !== "leons-integration" && (
          <div style={{ padding: "16px 24px", borderTop: "1px solid #f0f0f0" }}>
            <Link href={`/site/${website.slug}/contact`} className="site-btn-primary"
              style={{ width: "100%", textAlign: "center", display: "block" }}
              onClick={() => setMobileOpen(false)}>
              Get In Touch
            </Link>
          </div>
        )}
      </div>

      {/* ── MAIN CONTENT ── */}
      <main className={website.slug === "crudex-controls" ? "crudex-controls-site" : ""} style={{ paddingTop: isHeaderTransparent ? 0 : (website.slug === "crudex-controls" ? 106 : 72) }}>{children}</main>

      {/* ── FOOTER ── */}
      <PremiumFooter website={website} branding={branding} footerMenus={footerMenus} primary={primary} accent={accent} />

      {/* ── BACK TO TOP BUTTON ── */}
      {scrolled && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Back to top"
          style={{
            position: "fixed", bottom: whatsapp ? 100 : 28, right: 28, zIndex: 9999,
            width: 48, height: 48, borderRadius: "50%",
            background: "rgba(15, 23, 42, 0.8)", backdropFilter: "blur(4px)",
            color: "#fff", border: "1px solid rgba(255,255,255,0.2)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
            cursor: "pointer", transition: "transform 0.25s, background-color 0.25s",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.1)"; e.currentTarget.style.backgroundColor = "var(--sp)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.backgroundColor = "rgba(15, 23, 42, 0.8)"; }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="18 15 12 9 6 15"></polyline>
          </svg>
        </button>
      )}

      {/* ── WHATSAPP FLOAT ── */}
      {whatsapp && (
        <a href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`}
          target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"
          style={{
            position: "fixed", bottom: 28, right: 28, zIndex: 9999,
            width: 58, height: 58, borderRadius: "50%",
            background: "linear-gradient(135deg, #25D366, #128C7E)",
            color: "#fff", display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 4px 20px rgba(37,211,102,0.45)",
            textDecoration: "none", transition: "transform 0.25s, box-shadow 0.25s",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.12)"; e.currentTarget.style.boxShadow = "0 8px 28px rgba(37,211,102,0.55)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.boxShadow = "0 4px 20px rgba(37,211,102,0.45)"; }}>
          <svg viewBox="0 0 24 24" fill="currentColor" width="28" height="28">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
          </svg>
        </a>
      )}

      {branding?.customJs && <script dangerouslySetInnerHTML={{ __html: branding.customJs }} />}
    </>
  );
}

function MegaMenuLink({ child, primary }: { child: any; primary: string }) {
  return (
    <Link
      href={child.url ?? "#"}
      style={{
        display: "block",
        padding: "6px 8px",
        fontSize: "13px",
        color: "#475569",
        textDecoration: "none",
        borderRadius: "6px",
        transition: "all 0.2s",
        textAlign: "left",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = "#f0f7ff";
        e.currentTarget.style.color = primary;
        e.currentTarget.style.paddingLeft = "12px";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = "transparent";
        e.currentTarget.style.color = "#475569";
        e.currentTarget.style.paddingLeft = "8px";
      }}
    >
      {child.label}
    </Link>
  );
}

// ── Desktop Nav Item with Mega Dropdown ──────────────────────────────────────

function DesktopNavItem({ item, websiteSlug, primary, accent }: { item: MenuItem; websiteSlug: string; primary: string; accent: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const href = item.url ?? `/site/${websiteSlug}/${item.pageId ?? ""}`;
  const hasChildren = item.children && item.children.length > 0;
  const isMega = (item as any).isMega || item.id === "li-products-solutions";

  return (
    <div ref={ref} style={{ position: isMega ? "static" : "relative" }}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}>
      <Link href={hasChildren ? "#" : href}
        onClick={(e) => {
          if (hasChildren) {
            e.preventDefault();
            return;
          }
          if (href.includes("#")) {
            const [path, hash] = href.split("#");
            const currentPath = window.location.pathname;
            if (currentPath === path || currentPath === path + "/") {
              e.preventDefault();
              const target = document.getElementById(hash);
              if (target) {
                target.scrollIntoView({ behavior: "smooth" });
                window.history.pushState(null, "", href);
              }
            }
          }
        }}
        style={{
          display: "flex", alignItems: "center", gap: 4,
          padding: "8px 14px", borderRadius: 6,
          fontWeight: 600, fontSize: 14, color: "var(--hlc)",
          textDecoration: "none", transition: "color 0.2s",
          whiteSpace: "nowrap",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.color = "var(--hlhc)")}
        onMouseLeave={(e) => (e.currentTarget.style.color = "var(--hlc)")}>
        {item.label === "Home" && websiteSlug !== "leons-integration" && <span className="fas fa-home me-1" style={{ fontSize: "14px" }} />}
        {item.label === "Login" && websiteSlug !== "leons-integration" && <span className="fas fa-user me-1" style={{ fontSize: "14px" }} />}
        {item.label}
        {hasChildren && (
          <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor"
            style={{ transition: "transform 0.2s", transform: open ? "rotate(180deg)" : "none" }}>
            <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          </svg>
        )}
      </Link>

      {hasChildren && open && (
        isMega ? (
          <div className="mega-dropdown" style={{
            position: "absolute",
            top: "calc(100% + 1px)",
            left: "50%",
            transform: "translateX(-50%)",
            background: "#ffffff",
            borderRadius: "16px",
            padding: "24px",
            boxShadow: "0 20px 48px rgba(0,0,0,0.12)",
            border: "1px solid rgba(0,0,0,0.08)",
            width: "1000px",
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "24px",
            zIndex: 1000,
            animation: "dropdownFadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards"
          }}>
            {/* Column 1: Control Cards & Smart Energy */}
            <div style={{ display: "flex", flexDirection: "column", gap: "20px", textAlign: "left" }}>
              <div>
                <h6 style={{ fontSize: "13px", fontWeight: "800", color: "#1b4d8c", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "8px", borderBottom: "2px solid #f0f4f8", paddingBottom: "6px" }}>Control Cards</h6>
                <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                  {item.children?.find(c => c.id === "lic-control-cards")?.children?.map((child: any) => (
                    <MegaMenuLink key={child.id} child={child} primary={primary} />
                  ))}
                </div>
              </div>
              <div>
                <h6 style={{ fontSize: "13px", fontWeight: "800", color: "#1b4d8c", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "8px", borderBottom: "2px solid #f0f4f8", paddingBottom: "6px" }}>Smart Energy</h6>
                <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                  {item.children?.find(c => c.id === "lic-smart-energy")?.children?.map((child: any) => (
                    <MegaMenuLink key={child.id} child={child} primary={primary} />
                  ))}
                </div>
              </div>
            </div>

            {/* Column 2: IoT & IIoT Modules (Bluetooth, GSM, Wi-Fi) */}
            <div style={{ display: "flex", flexDirection: "column", gap: "20px", textAlign: "left" }}>
              <div>
                <h6 style={{ fontSize: "13px", fontWeight: "800", color: "#1b4d8c", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "8px", borderBottom: "2px solid #f0f4f8", paddingBottom: "6px" }}>IoT & IIoT Modules</h6>
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  {/* Bluetooth Modules */}
                  <div>
                    <span style={{ fontSize: "11px", fontWeight: "700", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: "6px", paddingLeft: "8px" }}>
                      Bluetooth Modules
                    </span>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", paddingLeft: "8px" }}>
                      {item.children?.find(c => c.id === "lic-iot-modules")?.children?.find((s: any) => s.id === "lic-sub-bluetooth")?.children?.map((child: any) => (
                        <Link key={child.id} href={child.url!} style={{
                          fontSize: "11px", fontWeight: "600", color: "#475569", background: "#f1f5f9", padding: "3px 8px", borderRadius: "4px", textDecoration: "none", transition: "all 0.2s"
                        }} onMouseEnter={e => { e.currentTarget.style.background = "#1b4d8c"; e.currentTarget.style.color = "#ffffff"; }} onMouseLeave={e => { e.currentTarget.style.background = "#f1f5f9"; e.currentTarget.style.color = "#475569"; }}>
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  </div>

                  {/* GSM / GPS Modules */}
                  <div>
                    <span style={{ fontSize: "11px", fontWeight: "700", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: "4px", paddingLeft: "8px" }}>
                      GSM / GPS Modules
                    </span>
                    <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                      {item.children?.find(c => c.id === "lic-iot-modules")?.children?.find((s: any) => s.id === "lic-sub-gsm")?.children?.map((child: any) => (
                        <MegaMenuLink key={child.id} child={child} primary={primary} />
                      ))}
                    </div>
                  </div>

                  {/* Wi-Fi Modules */}
                  <div>
                    <span style={{ fontSize: "11px", fontWeight: "700", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: "4px", paddingLeft: "8px" }}>
                      Wi-Fi Modules
                    </span>
                    <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                      {item.children?.find(c => c.id === "lic-iot-modules")?.children?.find((s: any) => s.id === "lic-sub-wifi")?.children?.map((child: any) => (
                        <MegaMenuLink key={child.id} child={child} primary={primary} />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Column 3: Renewable Energy Solutions */}
            <div style={{ textAlign: "left" }}>
              <h6 style={{ fontSize: "13px", fontWeight: "800", color: "#1b4d8c", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "8px", borderBottom: "2px solid #f0f4f8", paddingBottom: "6px" }}>Renewable Energy Solutions</h6>
              <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                {item.children?.find(c => c.id === "lic-renewable-solutions")?.children?.map((child: any) => (
                  <MegaMenuLink key={child.id} child={child} primary={primary} />
                ))}
              </div>
            </div>

            {/* Column 4: Lighting & Thermal Printing Solutions */}
            <div style={{ display: "flex", flexDirection: "column", gap: "20px", textAlign: "left" }}>
              <div>
                <h6 style={{ fontSize: "13px", fontWeight: "800", color: "#1b4d8c", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "8px", borderBottom: "2px solid #f0f4f8", paddingBottom: "6px" }}>Lighting Solutions</h6>
                <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                  {item.children?.find(c => c.id === "lic-lighting-solutions")?.children?.map((child: any) => (
                    <MegaMenuLink key={child.id} child={child} primary={primary} />
                  ))}
                </div>
              </div>
              <div>
                <h6 style={{ fontSize: "13px", fontWeight: "800", color: "#1b4d8c", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "8px", borderBottom: "2px solid #f0f4f8", paddingBottom: "6px" }}>Thermal Printing</h6>
                <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                  {item.children?.find(c => c.id === "lic-thermal-printing")?.children?.map((child: any) => (
                    <MegaMenuLink key={child.id} child={child} primary={primary} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="premium-dropdown" style={{
            position: "absolute",
            top: "calc(100% + 4px)",
            left: "50%",
            transform: "translateX(-50%)",
            background: "#fff",
            borderRadius: "12px",
            padding: "8px 0",
            boxShadow: "0 10px 40px rgba(0,0,0,0.08)",
            border: "1px solid rgba(0,0,0,0.05)",
            minWidth: item.id === "li-industries" ? "260px" : "220px",
            zIndex: 200,
            transformOrigin: "top center",
            animation: "dropdownFadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards"
          }}>
            {item.children!.map((child) => (
              <Link key={child.id}
                href={child.url ?? `/site/${websiteSlug}/${child.pageId ?? ""}`}
                target={child.target ?? "_self"}
                style={{
                  display: "flex", alignItems: "center", gap: 10,
                  padding: "10px 20px", textDecoration: "none",
                  color: "#374151", fontSize: 14, fontWeight: 500,
                  transition: "all 0.15s",
                  textAlign: "left"
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "#f8f9ff"; e.currentTarget.style.color = primary; e.currentTarget.style.paddingLeft = "24px"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#374151"; e.currentTarget.style.paddingLeft = "20px"; }}>
                {child.label}
              </Link>
            ))}
          </div>
        )
      )}
    </div>
  );
}

// ── Mobile Sub Nav Items for Recursive Drawers ───────────────────────────────

function MobileSubNavItem({ item, websiteSlug, primary, onClose }: {
  item: any; websiteSlug: string; primary: string; onClose: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const href = item.url ?? "#";
  const hasChildren = item.children && item.children.length > 0;

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingLeft: "12px" }}>
        <Link href={hasChildren ? "#" : href}
          onClick={(e) => {
            if (hasChildren) {
              e.preventDefault();
              setExpanded(!expanded);
            } else {
              onClose();
            }
          }}
          style={{
            flex: 1, display: "block", padding: "10px 24px",
            fontWeight: 500, fontSize: "14px", color: "#374151",
            textDecoration: "none",
            textAlign: "left"
          }}>
          {item.label}
        </Link>
        {hasChildren && (
          <button onClick={() => setExpanded(!expanded)} style={{ background: "none", border: "none", cursor: "pointer", padding: "10px 20px", color: "#888" }}>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"
              style={{ transform: expanded ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}>
              <path d="M2 4l4 4 4-4" />
            </svg>
          </button>
        )}
      </div>
      {hasChildren && expanded && (
        <div style={{ background: "#f1f5f9", borderLeft: "3px solid #cbd5e1" }}>
          {item.children!.map((subChild: any) => (
            <MobileSubSubNavItem key={subChild.id} item={subChild} websiteSlug={websiteSlug} primary={primary} onClose={onClose} />
          ))}
        </div>
      )}
    </div>
  );
}

function MobileSubSubNavItem({ item, websiteSlug, primary, onClose }: {
  item: any; websiteSlug: string; primary: string; onClose: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const href = item.url ?? "#";
  const hasChildren = item.children && item.children.length > 0;

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingLeft: "24px" }}>
        <Link href={hasChildren ? "#" : href}
          onClick={(e) => {
            if (hasChildren) {
              e.preventDefault();
              setExpanded(!expanded);
            } else {
              onClose();
            }
          }}
          style={{
            flex: 1, display: "block", padding: "8px 24px",
            fontWeight: 500, fontSize: "13px", color: "#475569",
            textDecoration: "none",
            textAlign: "left"
          }}>
          {item.label}
        </Link>
        {hasChildren && (
          <button onClick={() => setExpanded(!expanded)} style={{ background: "none", border: "none", cursor: "pointer", padding: "8px 20px", color: "#aaa" }}>
            <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"
              style={{ transform: expanded ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}>
              <path d="M2 4l4 4 4-4" />
            </svg>
          </button>
        )}
      </div>
      {hasChildren && expanded && (
        <div style={{ background: "#e2e8f0", paddingLeft: "36px", textAlign: "left" }}>
          {item.children!.map((deepChild: any) => (
            <Link key={deepChild.id} href={deepChild.url ?? "#"} onClick={onClose} style={{
              display: "block", padding: "8px 24px", fontSize: "12px", color: "#64748b", textDecoration: "none"
            }}>
              {deepChild.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Mobile Nav Item ───────────────────────────────────────────────────────────

function MobileNavItem({ item, websiteSlug, primary, expanded, onToggle, onClose }: {
  item: MenuItem; websiteSlug: string; primary: string;
  expanded: boolean; onToggle: () => void; onClose: () => void;
}) {
  const href = item.url ?? `/site/${websiteSlug}/${item.pageId ?? ""}`;
  const hasChildren = item.children && item.children.length > 0;

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Link href={hasChildren ? "#" : href}
          onClick={(e) => {
            if (hasChildren) {
              e.preventDefault();
              onToggle();
            } else {
              if (href.includes("#")) {
                const [path, hash] = href.split("#");
                const currentPath = window.location.pathname;
                if (currentPath === path || currentPath === path + "/") {
                  e.preventDefault();
                  const target = document.getElementById(hash);
                  if (target) {
                    target.scrollIntoView({ behavior: "smooth" });
                    window.history.pushState(null, "", href);
                  }
                }
              }
              onClose();
            }
          }}
          style={{
            flex: 1, display: "block", padding: "12px 24px",
            fontWeight: 600, fontSize: 15, color: "#1a1a2e",
            textDecoration: "none",
            textAlign: "left"
          }}>
          {item.label === "Home" && websiteSlug !== "leons-integration" && <span className="fas fa-home me-1" style={{ fontSize: "14px" }} />}
          {item.label === "Login" && websiteSlug !== "leons-integration" && <span className="fas fa-user me-1" style={{ fontSize: "14px" }} />}
          {item.label}
        </Link>
        {hasChildren && (
          <button onClick={onToggle} style={{ background: "none", border: "none", cursor: "pointer", padding: "12px 20px", color: "#666" }}>
            <svg width="14" height="14" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"
              style={{ transform: expanded ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}>
              <path d="M2 4l4 4 4-4" />
            </svg>
          </button>
        )}
      </div>
      {hasChildren && expanded && (
        <div style={{ background: "#f8f9ff", borderTop: "1px solid #eee", borderBottom: "1px solid #eee" }}>
          {item.children!.map((child) => (
            <MobileSubNavItem key={child.id} item={child} websiteSlug={websiteSlug} primary={primary} onClose={onClose} />
          ))}
        </div>
      )}
    </div>
  );
}

// ── Premium Footer ────────────────────────────────────────────────────────────

function PremiumFooter({ website, branding, footerMenus, primary, accent }: {
  website: { id: string; name: string; slug: string };
  branding: WebsiteBranding | null;
  footerMenus: { id: string; type: string; name: string; items: MenuItem[] }[];
  primary: string; accent: string;
}) {
  const isCrudex = website.slug === "crudex-controls";
  const footerBg = branding?.footerBg ?? "#0f172a";
  const footerText = branding?.footerText ?? "#94a3b8";
  
  if (isCrudex) {
    return (
      <footer style={{ background: "#111827", color: "#9ca3af", borderTop: "1px solid rgba(255,255,255,0.05)" }}>
        {/* Top bar accent */}
        <div style={{ height: 3, background: `linear-gradient(90deg, #f9580e, #22c55e)` }} />

        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "64px 24px 40px" }}>
          <div className="row g-4" style={{ display: "flex", flexWrap: "wrap" }}>
            {/* About Crudex */}
            <div className="col-12 col-md-3 mb-4">
              <h6 style={{ color: "#fff", fontWeight: 700, fontSize: 13, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 20, fontFamily: "var(--sf)" }}>
                ABOUT CRUDEX
              </h6>
              <p style={{ fontSize: 14, lineHeight: 1.7, color: "#9ca3af", marginBottom: 20, textAlign: "left" }}>
                Crudex Controls Pvt. Ltd. is a leading provider of innovative solutions in fuel dispensing, renewable energy, power backup and EV charging. We are committed to delivering quality, reliability and value to our customers.
              </p>
            </div>

            {/* Quick Links */}
            <div className="col-6 col-md-2 mb-4">
              <h6 style={{ color: "#fff", fontWeight: 700, fontSize: 13, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 20, fontFamily: "var(--sf)" }}>
                QUICK LINKS
              </h6>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, textAlign: "left" }}>
                {[
                  ["About Us", "/site/crudex-controls/about"],
                  ["Products & Solutions", "/site/crudex-controls/products"],
                  ["Software", "/site/crudex-controls/software"],
                  ["Services", "/site/crudex-controls/services"],
                  ["Resources", "/site/crudex-controls/resources"],
                  ["Contact Us", "/site/crudex-controls/contact"]
                ].map(([label, url]) => (
                  <li key={label} style={{ marginBottom: 10 }}>
                    <Link href={url}
                      style={{ color: "#9ca3af", textDecoration: "none", fontSize: 14, transition: "color 0.2s" }}
                      onMouseEnter={(e) => (e.currentTarget.style.color = "#fff")}
                      onMouseLeave={(e) => (e.currentTarget.style.color = "#9ca3af")}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Our Solutions */}
            <div className="col-6 col-md-3 mb-4">
              <h6 style={{ color: "#fff", fontWeight: 700, fontSize: 13, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 20, fontFamily: "var(--sf)" }}>
                OUR SOLUTIONS
              </h6>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, textAlign: "left" }}>
                {[
                  ["Fuel Dispensers", "/site/crudex-controls/services"],
                  ["Software Solutions", "/site/crudex-controls/software"],
                  ["Solar Streetlight Solutions", "/site/crudex-controls/products"],
                  ["Solar Pump Controllers", "/site/crudex-controls/products"],
                  ["Solar Inverters & MPPT Chargers", "/site/crudex-controls/products"],
                  ["Smart BPS Solutions", "/site/crudex-controls/products"],
                  ["EV Charger Solutions", "/site/crudex-controls/services"]
                ].map(([sol, url]) => (
                  <li key={sol} style={{ marginBottom: 10 }}>
                    <Link href={url}
                      style={{ color: "#9ca3af", textDecoration: "none", fontSize: 14, transition: "color 0.2s" }}
                      onMouseEnter={(e) => (e.currentTarget.style.color = "#fff")}
                      onMouseLeave={(e) => (e.currentTarget.style.color = "#9ca3af")}>
                      {sol}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Get In Touch */}
            <div className="col-12 col-md-4 mb-4">
              <h6 style={{ color: "#fff", fontWeight: 700, fontSize: 13, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 20, fontFamily: "var(--sf)" }}>
                GET IN TOUCH
              </h6>
              <div style={{ display: "flex", flexDirection: "column", gap: 14, fontSize: 14, color: "#9ca3af", textAlign: "left", marginBottom: 24 }}>
                <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                  <span className="fas fa-phone" style={{ color: "#f9580e", marginTop: 4 }} />
                  <span>+91 79 4900 3200</span>
                </div>
                <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                  <span className="fas fa-envelope" style={{ color: "#f9580e", marginTop: 4 }} />
                  <span>info@crudexcontrols.com</span>
                </div>
                <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                  <span className="fas fa-location-dot" style={{ color: "#f9580e", marginTop: 4 }} />
                  <span>B-45, Mahesana GIDC, Visnagar, Mahesana - 382 635. Gujarat, India</span>
                </div>
              </div>

              <h6 style={{ color: "#fff", fontWeight: 700, fontSize: 13, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 12, fontFamily: "var(--sf)" }}>
                FOLLOW US
              </h6>
              <div style={{ display: "flex", gap: 10 }}>
                {[
                  ["linkedin", "https://linkedin.com", "fa-linkedin-in"],
                  ["facebook", "https://facebook.com", "fa-facebook-f"],
                  ["youtube", "https://youtube.com", "fa-youtube"]
                ].map(([platform, url, iconClass]) => (
                  <a key={platform} href={url} target="_blank" rel="noreferrer"
                    style={{
                      width: 36, height: 36, borderRadius: "50%",
                      background: "rgba(255,255,255,0.06)",
                      display: "flex", alignItems: "center", justifyItems: "center", justifyContent: "center",
                      color: "#fff", textDecoration: "none", fontSize: 14,
                      transition: "background 0.2s",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "#f9580e")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.06)")}>
                    <i className={`fa-brands ${iconClass}`} />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom bar */}
          <div style={{ borderTop: "1px solid rgba(255,255,255,0.08)", marginTop: 48, paddingTop: 28, display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
            <p style={{ margin: 0, fontSize: 13, color: "#9ca3af" }}>
              © 2024 Crudex Controls Pvt. Ltd. All Rights Reserved.
            </p>
            <div style={{ display: "flex", gap: 20 }}>
              {[["Privacy Policy", "/site/crudex-controls#contact"], ["Terms & Conditions", "/site/crudex-controls#contact"]].map(([label, url]) => (
                <Link key={label} href={url}
                  style={{ color: "#9ca3af", textDecoration: "none", fontSize: 12, transition: "color 0.2s" }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "#fff")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "#9ca3af")}>
                  {label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </footer>
    );
  }

  if (website.slug === "leons-integration") {
    return (
      <footer style={{ background: "#ffffff", color: "#333333", borderTop: "1px solid #e2e8f0" }}>
        {/* Social Media Bar */}
        <div style={{ background: "#113e79", padding: "16px 24px" }}>
          <div style={{ maxWidth: 1280, margin: "0 auto", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "16px" }}>
            <span style={{ color: "#ffffff", fontWeight: "700", fontSize: "14px", letterSpacing: "1px" }}>
              FOLLOW US ON SOCIAL MEDIA
            </span>
            <div style={{ display: "flex", gap: "12px" }}>
              {/* FB */}
              <a href="#" style={{ width: "32px", height: "32px", background: "#3b5998", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", textDecoration: "none", borderRadius: "3px", fontSize: "14px" }}>
                <i className="fab fa-facebook-f" />
              </a>
              {/* Twitter */}
              <a href="#" style={{ width: "32px", height: "32px", background: "#1da1f2", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", textDecoration: "none", borderRadius: "3px", fontSize: "14px" }}>
                <i className="fab fa-twitter" />
              </a>
              {/* LinkedIn */}
              <a href="#" style={{ width: "32px", height: "32px", background: "#0077b5", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", textDecoration: "none", borderRadius: "3px", fontSize: "14px" }}>
                <i className="fab fa-linkedin-in" />
              </a>
              {/* Instagram */}
              <a href="#" style={{ width: "32px", height: "32px", background: "#c13584", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", textDecoration: "none", borderRadius: "3px", fontSize: "14px" }}>
                <i className="fab fa-instagram" />
              </a>
              {/* WhatsApp */}
              <a href="#" style={{ width: "32px", height: "32px", background: "#25d366", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", textDecoration: "none", borderRadius: "3px", fontSize: "14px" }}>
                <i className="fab fa-whatsapp" />
              </a>
              {/* Amazon */}
              <a href="#" style={{ width: "32px", height: "32px", background: "#ff9900", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", textDecoration: "none", borderRadius: "3px", fontSize: "14px" }}>
                <i className="fab fa-amazon" />
              </a>
              {/* Yellow Icon */}
              <a href="#" style={{ width: "32px", height: "32px", background: "#ffcc00", display: "flex", alignItems: "center", justifyContent: "center", color: "#333", textDecoration: "none", borderRadius: "3px", fontSize: "14px" }}>
                <i className="fas fa-bolt" />
              </a>
            </div>
          </div>
        </div>

        {/* White Footer Grid */}
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "48px 24px 32px", background: "#ffffff" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "32px" }}>
            {/* About Company Column */}
            <div>
              <h6 style={{ color: "#113e79", fontWeight: "700", fontSize: "14px", borderLeft: "3px solid #113e79", paddingLeft: "8px", marginBottom: "16px", textTransform: "uppercase", fontFamily: "var(--sf)" }}>
                About Company
              </h6>
              <div style={{ marginBottom: "20px" }}>
                <img src="/leons-logo.png" alt="LEONS' Integrations" style={{ height: "42px", maxWidth: "180px", objectFit: "contain" }} />
              </div>
              <h6 style={{ color: "#113e79", fontWeight: "700", fontSize: "14px", borderLeft: "3px solid #113e79", paddingLeft: "8px", marginBottom: "12px", textTransform: "uppercase", fontFamily: "var(--sf)" }}>
                Quick Links
              </h6>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, textAlign: "left" }}>
                <li style={{ marginBottom: "8px" }}>
                  <Link href="/site/leons-integration/about" style={{ color: "#555555", textDecoration: "none", fontSize: "13px", transition: "color 0.2s" }} onMouseEnter={(e) => e.currentTarget.style.color = "#113e79"} onMouseLeave={(e) => e.currentTarget.style.color = "#555555"}>
                    What Defines us? | Why Choose us?
                  </Link>
                </li>
                <li style={{ marginBottom: "8px" }}>
                  <Link href="/site/leons-integration/customization" style={{ color: "#555555", textDecoration: "none", fontSize: "13px", transition: "color 0.2s" }} onMouseEnter={(e) => e.currentTarget.style.color = "#113e79"} onMouseLeave={(e) => e.currentTarget.style.color = "#555555"}>
                    Need Customization?
                  </Link>
                </li>
              </ul>
            </div>

            {/* Policies Column */}
            <div>
              <h6 style={{ color: "#113e79", fontWeight: "700", fontSize: "14px", borderLeft: "3px solid #113e79", paddingLeft: "8px", marginBottom: "16px", textTransform: "uppercase", fontFamily: "var(--sf)" }}>
                Policies
              </h6>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, textAlign: "left" }}>
                {[
                  ["Privacy Policy", "/site/leons-integration/privacy-policy"],
                  ["Terms & Conditions", "/site/leons-integration/terms"],
                  ["Refund Policy", "/site/leons-integration/refund-policy"],
                  ["Shipping Policy", "/site/leons-integration/shipping-policy"]
                ].map(([label, url]) => (
                  <li key={label} style={{ marginBottom: "8px", display: "flex", alignItems: "center" }}>
                    <span style={{ color: "#1a73e8", marginRight: "8px", fontSize: "10px" }}>›</span>
                    <Link href={url} style={{ color: "#555555", textDecoration: "none", fontSize: "13px", transition: "color 0.2s" }} onMouseEnter={(e) => e.currentTarget.style.color = "#113e79"} onMouseLeave={(e) => e.currentTarget.style.color = "#555555"}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Info Column */}
            <div>
              <h6 style={{ color: "#113e79", fontWeight: "700", fontSize: "14px", borderLeft: "3px solid #113e79", paddingLeft: "8px", marginBottom: "16px", textTransform: "uppercase", fontFamily: "var(--sf)" }}>
                Contact Info
              </h6>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "13px", color: "#555555", textAlign: "left" }}>
                <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                  <i className="fas fa-location-dot" style={{ color: "#1a73e8", marginTop: "4px" }} />
                  <span>10 Desai Apt. , Opp Dev Commercial Centre, Vadodara-390021</span>
                </div>
                <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                  <i className="fas fa-phone" style={{ color: "#1a73e8" }} />
                  <span>(+91)-8000718085</span>
                </div>
                <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                  <i className="fas fa-phone" style={{ color: "#1a73e8" }} />
                  <span>(+91)-8000118085</span>
                </div>
                <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                  <i className="fas fa-envelope" style={{ color: "#1a73e8" }} />
                  <a href="mailto:Inquiry@leons-group.com" style={{ color: "#555555", textDecoration: "none", transition: "color 0.2s" }} onMouseEnter={(e) => e.currentTarget.style.color = "#113e79"} onMouseLeave={(e) => e.currentTarget.style.color = "#555555"}>Inquiry@leons-group.com</a>
                </div>
              </div>
            </div>

            {/* Give Us a Visit Column */}
            <div>
              <h6 style={{ color: "#113e79", fontWeight: "700", fontSize: "14px", borderLeft: "3px solid #113e79", paddingLeft: "8px", marginBottom: "16px", textTransform: "uppercase", fontFamily: "var(--sf)" }}>
                Give Us a Visit
              </h6>
              <div style={{ width: "100%", height: "130px", borderRadius: "4px", overflow: "hidden", border: "1px solid #ddd" }}>
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3691.0620156455893!2d73.14153627533588!3d22.313494242417004!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395fc900598ce785%3A0xd11d2a0afe572349!2sLeons%20Integrations!5e0!3m2!1sen!2sin!4v1729593378558!5m2!1sen!2sin"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Dark Copyright Line */}
        <div style={{ background: "#111111", padding: "16px 24px", textAlign: "center" }}>
          <p style={{ margin: 0, fontSize: "12px", color: "#ffffff", opacity: 0.8 }}>
            Copyright © 2026 Leons&apos; Integrations Private Limited
          </p>
        </div>

        {/* Floating Chat Button */}
        <button
          style={{
            position: "fixed",
            bottom: "24px",
            right: "24px",
            width: "56px",
            height: "56px",
            borderRadius: "50%",
            background: "#0078ff",
            color: "#ffffff",
            border: "none",
            boxShadow: "0 4px 16px rgba(0,120,255,0.3)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            transition: "all 0.2s"
          }}
          onMouseEnter={(e) => e.currentTarget.style.transform = "scale(1.08)"}
          onMouseLeave={(e) => e.currentTarget.style.transform = "scale(1)"}
          onClick={() => alert("Chat support initiated")}
        >
          <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>
        </button>
      </footer>
    );
  }

  let social: Record<string, string> | null = null;
  if (branding?.socialLinks) {
    if (typeof branding.socialLinks === "string") {
      try {
        social = JSON.parse(branding.socialLinks);
      } catch (e) {
        console.error("Failed to parse social links inside footer:", e);
      }
    } else {
      social = branding.socialLinks as any;
    }
  }

  const socialIcons: Record<string, string> = {
    linkedin: "in", twitter: "𝕏", facebook: "f", instagram: "ig",
    youtube: "▶", github: "gh", whatsapp: "wa",
  };

  return (
    <footer style={{ background: footerBg, color: footerText }}>
      {/* Top bar accent */}
      <div style={{ height: 3, background: `linear-gradient(90deg, ${primary}, ${accent})` }} />

      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "64px 24px 40px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 48 }}>

          {/* Brand column */}
          <div>
            {branding?.logoUrl
              ? <img src={branding.logoUrl} alt={website.name}
                  style={{ height: 40, objectFit: "contain", filter: "brightness(0) invert(1)", marginBottom: 16 }} />
              : <div style={{ fontWeight: 800, fontSize: 22, color: "#fff", marginBottom: 16, fontFamily: "var(--sf)" }}>{website.name}</div>}
            {branding?.footerText && (
              <p style={{ fontSize: 14, lineHeight: 1.7, color: footerText, marginBottom: 20 }}>{branding.footerText}</p>
            )}
            {social && (
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                {Object.entries(social).filter(([k]) => k !== "whatsapp").map(([platform, url]) => (
                  <a key={platform} href={url} target="_blank" rel="noreferrer"
                    style={{
                      width: 36, height: 36, borderRadius: 8,
                      background: "rgba(255,255,255,0.08)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      color: "#fff", textDecoration: "none", fontSize: 12, fontWeight: 700,
                      transition: "background 0.2s",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = primary)}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.08)")}>
                    {socialIcons[platform] ?? platform.slice(0, 2).toUpperCase()}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Footer menu columns */}
          {footerMenus.map((menu) => (
            <div key={menu.id}>
              <h6 style={{ color: "#fff", fontWeight: 700, fontSize: 13, letterSpacing: 2, textTransform: "uppercase", marginBottom: 20 }}>
                {menu.name}
              </h6>
              <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                {menu.items.map((item) => (
                  <li key={item.id} style={{ marginBottom: 10 }}>
                    <Link href={item.url ?? `/site/${website.slug}`}
                      style={{ color: footerText, textDecoration: "none", fontSize: 14, transition: "color 0.2s" }}
                      onMouseEnter={(e) => (e.currentTarget.style.color = "#fff")}
                      onMouseLeave={(e) => (e.currentTarget.style.color = footerText)}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Contact column */}
          <div>
            <h6 style={{ color: "#fff", fontWeight: 700, fontSize: 13, letterSpacing: 2, textTransform: "uppercase", marginBottom: 20 }}>
              Contact
            </h6>
            <Link href={`/site/${website.slug}/contact`}
              style={{ display: "inline-block", marginBottom: 12, padding: "10px 20px", background: primary, color: "#fff", borderRadius: 6, textDecoration: "none", fontSize: 13, fontWeight: 600 }}>
              Send a Message
            </Link>
            {social?.whatsapp && (
              <a href={`https://wa.me/${social.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer"
                style={{ display: "flex", alignItems: "center", gap: 8, color: "#25D366", textDecoration: "none", fontSize: 13, marginTop: 8 }}>
                <span style={{ fontSize: 16 }}>💬</span> WhatsApp Us
              </a>
            )}
          </div>

          {/* Newsletter Column */}
          <div>
            <h6 style={{ color: "#fff", fontWeight: 700, fontSize: 13, letterSpacing: 2, textTransform: "uppercase", marginBottom: 20 }}>
              Newsletter
            </h6>
            <p style={{ fontSize: 13, lineHeight: 1.6, color: footerText, marginBottom: 16 }}>
              Subscribe to receive corporate press releases, division updates, and strategic reports.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                alert("Thank you for subscribing to our newsletter!");
                (e.target as HTMLFormElement).reset();
              }}
              style={{ display: "flex", gap: 6 }}
            >
              <input
                type="email"
                placeholder="Email Address"
                required
                style={{
                  background: "rgba(255, 255, 255, 0.05)",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  borderRadius: 6,
                  padding: "8px 12px",
                  color: "#fff",
                  fontSize: 13,
                  width: "100%",
                  outline: "none",
                  transition: "border-color 0.25s",
                }}
              />
              <button
                type="submit"
                className="site-btn-accent"
                style={{
                  padding: "8px 16px",
                  fontSize: 13,
                  border: "none",
                  cursor: "pointer",
                }}
              >
                Join
              </button>
            </form>
          </div>
        </div>

        {/* Bottom bar */}
        <div style={{ borderTop: "1px solid rgba(255,255,255,0.08)", marginTop: 48, paddingTop: 28, display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
          <p style={{ margin: 0, fontSize: 13, color: footerText }}>
            {branding?.footerCopyright ?? `© ${new Date().getFullYear()} ${website.name}. All rights reserved.`}
          </p>
          <div style={{ display: "flex", gap: 20 }}>
            {[["Privacy Policy", "privacy-policy"], ["Terms of Service", "terms"], ["Sitemap", "sitemap"]].map(([label, slug]) => (
              <Link key={slug} href={`/site/${website.slug}/${slug}`}
                style={{ color: footerText, textDecoration: "none", fontSize: 12, transition: "color 0.2s" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#fff")}
                onMouseLeave={(e) => (e.currentTarget.style.color = footerText)}>
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
