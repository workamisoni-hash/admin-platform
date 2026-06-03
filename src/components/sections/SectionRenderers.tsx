"use client";

import { SectionContent, SectionButton } from "@/types/content";
import VideoPlayer from "@/components/renderer/VideoPlayer";
import DynamicForm from "@/components/renderer/DynamicForm";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";

// ─── Shared helpers ────────────────────────────────────────────────────────────

// Crudex Icon Mapping Helpers
function getIconForTitle(title: string) {
  const t = title.toLowerCase();
  if (t.includes("dispenser") || t.includes("dispensing") || t.includes("fuel") || t.includes("conventional")) return "fa-gas-pump";
  if (t.includes("solar") || t.includes("renewable")) return "fa-solar-panel";
  if (t.includes("automation") || t.includes("iot") || t.includes("industrial") || t.includes("microchip")) return "fa-microchip";
  if (t.includes("software")) return "fa-laptop-code";
  if (t.includes("streetlight") || t.includes("street lighting") || t.includes("street-light")) return "fa-lightbulb";
  if (t.includes("pump")) return "fa-gears";
  if (t.includes("inverter") || t.includes("mppt")) return "fa-bolt";
  if (t.includes("bps") || t.includes("battery")) return "fa-battery-three-quarters";
  if (t.includes("charging") || t.includes("charger") || t.includes("ev")) return "fa-charging-station";
  return "fa-circle-dot";
}

function getIndustryIcon(title: string) {
  const t = title.toLowerCase();
  if (t.includes("oil & fuel") || t.includes("oil")) return { icon: "fa-gas-pump", color: "#f9580e" };
  if (t.includes("retail") || t.includes("outlet")) return { icon: "fa-store", color: "#f9580e" };
  if (t.includes("agriculture") || t.includes("farm")) return { icon: "fa-tractor", color: "#22c55e" };
  if (t.includes("government") || t.includes("psu") || t.includes("cities")) return { icon: "fa-building-columns", color: "#22c55e" };
  if (t.includes("commercial") || t.includes("industrial") || t.includes("plants")) return { icon: "fa-industry", color: "#f9580e" };
  if (t.includes("renewable") || t.includes("solar")) return { icon: "fa-solar-panel", color: "#22c55e" };
  if (t.includes("ev")) return { icon: "fa-charging-station", color: "#22c55e" };
  if (t.includes("infrastructure") || t.includes("contractor")) return { icon: "fa-helmet-safety", color: "#f9580e" };
  return { icon: "fa-circle-dot", color: "#f9580e" };
}

function getIconClassForFeature(iconEmoji: string) {
  if (!iconEmoji) return "fa-circle-check";
  if (iconEmoji.startsWith("fa-")) return iconEmoji;
  if (iconEmoji === "⚙️" || iconEmoji.includes("gear")) return "fa-gear";
  if (iconEmoji === "💼" || iconEmoji.includes("briefcase")) return "fa-briefcase";
  if (iconEmoji === "🤖" || iconEmoji.includes("robot")) return "fa-robot";
  if (iconEmoji === "🛠️" || iconEmoji.includes("wrench")) return "fa-screwdriver-wrench";
  if (iconEmoji === "⚡" || iconEmoji.includes("bolt")) return "fa-bolt";
  if (iconEmoji === "🚜" || iconEmoji.includes("tractor")) return "fa-tractor";
  if (iconEmoji === "🛡️" || iconEmoji.includes("shield")) return "fa-shield-halved";
  return "fa-circle-check";
}

function SectionWrapper({
  content, children, className = "", id,
}: { content: SectionContent; children: React.ReactNode; className?: string; id?: string }) {
  const pt = content.paddingTop ?? "py-5";
  const bg = content.bgColor;
  const color = content.textColor;
  const hasBgImage = !!content.backgroundImage;
  const hasVideo = !!(content.videoUrl || content.videoId);

  return (
    <section
      id={id}
      className={`${pt} ${className}`}
      style={{
        background: hasBgImage || hasVideo ? undefined : bg,
        color: color ?? undefined,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {hasBgImage && !hasVideo && (
        <div style={{
          position: "absolute", inset: 0, zIndex: 0,
          backgroundImage: `url(${content.backgroundImage})`,
          backgroundSize: "cover", backgroundPosition: "center",
        }}>
          {content.backgroundOverlay && (
            <div style={{ position: "absolute", inset: 0, background: content.backgroundOverlay }} />
          )}
        </div>
      )}
      {hasVideo && (
        <VideoPlayer content={content} background />
      )}
      {(hasBgImage || hasVideo) && content.backgroundOverlay && !hasBgImage && (
        <div style={{ position: "absolute", inset: 0, background: content.backgroundOverlay, zIndex: 1 }} />
      )}
      <div style={{ position: "relative", zIndex: 2 }}>{children}</div>
    </section>
  );
}

function Buttons({ buttons, centered = true }: { buttons?: SectionButton[]; centered?: boolean }) {
  if (!buttons?.length) return null;
  return (
    <div className={`d-flex flex-wrap gap-3 ${centered ? "justify-content-center" : "justify-content-start"} mt-4 reveal-on-scroll delay-300`}>
      {buttons.map((btn, i) => (
        <a key={i} href={btn.url} target={btn.target ?? "_self"}
          className={`site-btn-${btn.style === "outline" ? "outline" : btn.style === "secondary" ? "accent" : "primary"} hover-glow shadow-sm`}
          style={{ transition: "all 0.3s" }}>
          {btn.label}
        </a>
      ))}
    </div>
  );
}

// ─── Hero ──────────────────────────────────────────────────────────────────────

export function HeroSection({ content, websiteId }: { content: SectionContent; websiteId: string }) {
  const pathname = usePathname();
  const isCrudex = pathname?.includes("/crudex-controls");
  const isSplit = content.layout === "split";

  let headingElement: React.ReactNode = content.heading;
  if (isCrudex && content.heading) {
    if (content.heading === "Synergies With Energies") {
      headingElement = (
        <>
          Synergies <span style={{ color: "#f9580e" }}>With Energies</span>
        </>
      );
    } else if (content.heading.includes("TOMORROW'S INDUSTRY")) {
      headingElement = (
        <>
          ENGINEERING STRENGTH FOR <span style={{ color: "#f9580e" }}>TOMORROW'S INDUSTRY</span>
        </>
      );
    }
  }

  if (isCrudex) {
    const videoSrc = content.videoUrl || "https://videocdn.cdnpk.net/videos/e5f88f6e-651a-59dc-ac62-9b7af8a021a9/horizontal/previews/clear/large.mp4?token=exp=1780479703~hmac=747ca2548c317c196d5428f436bc163cdee369627114cd23536703de033e5393";
    return (
      <section id="home" className="crudex-hero-video-container">
        {/* Autoplay, muted, loop background video */}
        <video className="crudex-hero-video-bg" autoPlay muted loop playsInline>
          <source src={videoSrc} type="video/mp4" />
        </video>
        
        {/* Dark readability overlay mask */}
        <div className="crudex-hero-video-overlay" />
        
        <div className="container position-relative" style={{ zIndex: 3 }}>
          <div className="row align-items-center">
            <div className="col-12 col-lg-6 text-start">
              {content.subheading && (
                <span className="section-label mb-3 d-inline-block text-uppercase animate-fadeIn" style={{ color: "#f9580e", letterSpacing: "1.5px", fontWeight: "700" }}>
                  {content.subheading}
                </span>
              )}
              {content.heading && (
                <h1 className="display-4 fw-extrabold text-white mb-3 animate-fadeIn delay-100" style={{ fontFamily: "var(--sf)", letterSpacing: "-1.5px", lineHeight: 1.1 }}>
                  {headingElement}
                </h1>
              )}
              
              <div className="accent-line-left mb-4 animate-fadeIn delay-150" style={{ background: "#f9580e" }} />
              
              {content.description && (
                <p className="lead mb-4 text-white-50 animate-fadeIn delay-200" style={{ fontSize: "1.15rem", lineHeight: 1.6, maxWidth: "700px" }}>
                  {content.description}
                </p>
              )}
              
              <div className="d-flex flex-wrap gap-3 animate-fadeIn delay-300">
                {content.buttons?.map((btn, i) => (
                  <a key={i} href={btn.url} target={btn.target ?? "_self"}
                    className={`site-btn-${btn.style === "outline" ? "outline" : btn.style === "secondary" ? "accent" : "primary"} hover-glow shadow-sm`}
                    style={btn.style === "outline" ? { border: "2px solid rgba(255,255,255,0.4)", color: "#ffffff", background: "transparent" } : { background: "#f9580e", borderColor: "#f9580e", color: "#ffffff" }}>
                    {btn.label}
                  </a>
                ))}
              </div>
              
              {content.stats && Array.isArray(content.stats) && (
                <div className="crudex-hero-video-stats animate-fadeIn delay-400">
                  {content.stats.map((st: any, idx: number) => (
                    <div key={idx} className="crudex-hero-video-stat-card">
                      <span className="crudex-hero-video-stat-val">{st.value}{st.suffix}</span>
                      <span className="crudex-hero-video-stat-label">{st.label}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="col-12 col-lg-6 text-center mt-4 mt-lg-0 animate-fadeIn delay-300" style={{ alignSelf: "flex-end" }}>
              <img src="/images/crudex-hero-equipment.png" alt="Crudex Equipment" className="img-fluid" style={{ maxHeight: "650px", width: "100%", height: "auto", objectFit: "contain", filter: "drop-shadow(0 25px 50px rgba(0,0,0,0.55))", marginBottom: "-82px" }} />
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <SectionWrapper content={content} id="home" className={`py-0 ${isCrudex ? "crudex-hero-section" : ""}`}>
      <div className={`container py-5 ${isSplit ? "" : "text-center"}`}
        style={{ minHeight: isCrudex ? "380px" : "45vh", display: "flex", alignItems: "center", justifyContent: isSplit ? "space-between" : "center", position: "relative" }}>
        
        {/* Background Decorative Gradient Blurs */}
        {!isCrudex && (
          <>
            <div style={{
              position: "absolute", width: "400px", height: "400px", borderRadius: "50%",
              background: "radial-gradient(circle, var(--sp) 0%, transparent 70%)",
              opacity: 0.15, top: "-10%", left: "-10%", filter: "blur(60px)", zIndex: -1
            }} />
            <div style={{
              position: "absolute", width: "400px", height: "400px", borderRadius: "50%",
              background: "radial-gradient(circle, var(--sa) 0%, transparent 70%)",
              opacity: 0.15, bottom: "-10%", right: "-10%", filter: "blur(60px)", zIndex: -1
            }} />
          </>
        )}

        {isSplit ? (
          <div className="row align-items-center w-100 g-5">
            <div className="col-12 col-md-6 text-start">
              {content.subheading && (
                <span className="section-label reveal-on-scroll">
                  {content.subheading}
                </span>
              )}
              {content.heading && (
                <h1 className="display-4 fw-extrabold mb-3 reveal-on-scroll delay-100" style={{ letterSpacing: "-1.5px", lineHeight: 1.1, color: isCrudex ? "#ffffff" : undefined }}>
                  {headingElement}
                </h1>
              )}
              <div className="accent-line-left reveal-on-scroll delay-150" />
              {content.description && (
                <p className="lead mb-4 text-muted reveal-on-scroll delay-200" style={{ fontSize: "1.15rem", lineHeight: 1.6 }}>
                  {content.description}
                </p>
              )}
              <div className="d-flex flex-wrap gap-3 reveal-on-scroll delay-300">
                {content.buttons?.map((btn, i) => (
                  <a key={i} href={btn.url} target={btn.target ?? "_self"}
                    className={`site-btn-${btn.style === "outline" ? "outline" : btn.style === "secondary" ? "accent" : "primary"} hover-glow shadow-sm`}
                    style={isCrudex && btn.style === "outline" ? { border: "2px solid #e5e7eb", color: "#1f2937", background: "#ffffff" } : undefined}>
                    {btn.label}
                  </a>
                ))}
              </div>
              {isCrudex && content.stats && Array.isArray(content.stats) && (
                <div className="crudex-hero-stats-row reveal-on-scroll delay-400">
                  {content.stats.map((st: any, idx: number) => (
                    <div key={idx} className="crudex-hero-stat-col">
                      <span className="crudex-hero-stat-value">{st.value}{st.suffix}</span>
                      <span className="crudex-hero-stat-label">{st.label}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="col-12 col-md-6 reveal-on-scroll delay-300">
              <div className={isCrudex ? "crudex-hero-image-wrapper" : "img-zoom-container shadow-lg"} style={isCrudex ? {} : { borderRadius: 20, border: "4px solid rgba(255,255,255,0.8)" }}>
                {content.videoUrl || content.videoId ? (
                  <VideoPlayer content={content} className="rounded" />
                ) : content.imageUrl ? (
                  <>
                    <img src={content.imageUrl} alt={content.imageAlt ?? ""} className="img-fluid w-100" style={isCrudex ? { objectFit: "contain", maxHeight: 420 } : { objectFit: "cover", minHeight: 400 }} />
                    {isCrudex && (
                      <div className="crudex-hero-play-overlay" onClick={() => window.location.href = "#contact"}>
                        <div className="crudex-hero-play-icon">
                          <i className="fa-solid fa-play" />
                        </div>
                        <div className="crudex-hero-play-text">
                          {(content as any).videoOverlayLabel ?? "WATCH VIDEO"}
                        </div>
                      </div>
                    )}
                  </>
                ) : null}
              </div>
            </div>
          </div>
        ) : (
          <div className="mx-auto" style={{ maxWidth: 850 }}>
            {content.subheading && (
              <span className="section-label reveal-on-scroll">
                {content.subheading}
              </span>
            )}
            {content.heading && (
              <h1 className="display-3 fw-extrabold mb-3 reveal-on-scroll delay-100" style={{ letterSpacing: "-1.5px", lineHeight: 1.1 }}>
                {content.heading}
              </h1>
            )}
            <div className="accent-line reveal-on-scroll delay-150" />
            {content.description && (
              <p className="lead mb-4 text-muted reveal-on-scroll delay-200" style={{ fontSize: "1.2rem", lineHeight: 1.6 }}>
                {content.description}
              </p>
            )}
            <Buttons buttons={content.buttons} />
            {(content.videoUrl || content.videoId) && (
              <div className="mt-5 reveal-on-scroll delay-400">
                <div className="img-zoom-container shadow-lg mx-auto" style={{ maxWidth: 750, borderRadius: 20, border: "4px solid rgba(255,255,255,0.8)" }}>
                  <VideoPlayer content={content} className="rounded" />
                </div>
              </div>
            )}
            {content.imageUrl && !(content.videoUrl || content.videoId) && (
              <div className="mt-5 reveal-on-scroll delay-400">
                <div className="img-zoom-container shadow-lg mx-auto" style={{ maxWidth: 750, borderRadius: 20, border: "4px solid rgba(255,255,255,0.8)" }}>
                  <img src={content.imageUrl} alt={content.imageAlt ?? ""} className="img-fluid rounded" />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </SectionWrapper>
  );
}

// ─── About ─────────────────────────────────────────────────────────────────────

export function AboutSection({ content }: { content: SectionContent }) {
  const pathname = usePathname();
  const isCrudex = pathname?.includes("/crudex-controls");
  const isRight = content.layout === "right";
  const c = content as any;

  if (isCrudex) {
    if (c.layout === "driven-by") {
      return (
        <section id="about" className="py-5 animate-fadeIn">
          <div className="container py-4">
            {/* Driven by precision row */}
            <div className="row g-5 align-items-center mb-5">
              {/* Satisfaction box */}
              <div className="col-12 col-md-5 reveal-on-scroll">
                <div className="crudex-satisfaction-box">
                  <div className="crudex-stars-row">
                    {"★".repeat(c.rating ?? 5)}
                  </div>
                  <div className="crudex-satisfaction-value">
                    {c.satisfactionRate ?? "99%"}
                  </div>
                  <div className="crudex-satisfaction-label">
                    {c.satisfactionLabel ?? "Satisfaction Rate"}
                  </div>
                </div>
              </div>
              
              {/* Text details */}
              <div className="col-12 col-md-7 text-start reveal-on-scroll delay-200">
                {content.subheading && <span className="section-label" style={{ color: "#f9580e" }}>{content.subheading}</span>}
                {content.heading && <h2 className="display-5 fw-extrabold mb-3 text-dark" style={{ fontFamily: "var(--sf)", letterSpacing: "-1px" }}>{content.heading}</h2>}
                <div className="accent-line-left mb-4" />
                {content.description && <p className="lead mb-4 text-muted" style={{ fontSize: "1.1rem", lineHeight: "1.6" }}>{content.description}</p>}
                <div className="d-flex flex-wrap gap-3">
                  {content.buttons?.map((btn, i) => (
                    <a key={i} href={btn.url} target={btn.target ?? "_self"}
                      className="site-btn-primary hover-glow"
                      style={{ background: "#f9580e", borderColor: "#f9580e", color: "#ffffff", padding: "12px 30px", fontWeight: "700", borderRadius: "0px", textDecoration: "none", display: "inline-block" }}>
                      {btn.label} <span className="fas fa-arrow-right ms-1"></span>
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Sub-row: Blueprint image & Vision/Mission cards */}
            <div className="row g-4 align-items-stretch">
              <div className="col-12 col-lg-5 reveal-on-scroll">
                <div className="crudex-slant-bl h-100" style={{ minHeight: "350px", overflow: "hidden" }}>
                  <img src={content.imageUrl} alt={content.imageAlt ?? ""} className="w-100 h-100" style={{ objectFit: "cover", minHeight: "350px" }} />
                </div>
              </div>
              
              <div className="col-12 col-lg-7 reveal-on-scroll delay-200">
                <div className="row g-4 h-100">
                  <div className="col-12 col-sm-6">
                    <div className="crudex-vision-mission-card crudex-border-orange">
                      <div className="crudex-vm-card-title">
                        <span className="fa-solid fa-eye text-orange" />
                        {c.visionTitle ?? "VISION"}
                      </div>
                      <p className="crudex-vm-card-text">{c.visionText}</p>
                    </div>
                  </div>
                  <div className="col-12 col-sm-6">
                    <div className="crudex-vision-mission-card crudex-border-green">
                      <div className="crudex-vm-card-title">
                        <span className="fa-solid fa-bullseye text-green" />
                        {c.missionTitle ?? "MISSION"}
                      </div>
                      <p className="crudex-vm-card-text">{c.missionText}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      );
    }

    if (c.layout === "software") {
      return (
        <section id="software" className="py-5 animate-fadeIn">
          <div className="container py-4">
            <div className="row align-items-center g-5 flex-row-reverse">
              {/* Telemetry image */}
              <div className="col-12 col-md-5 reveal-on-scroll">
                <div className="img-zoom-container shadow-lg" style={{ borderRadius: 16 }}>
                  <img src={content.imageUrl} alt={content.imageAlt ?? ""} className="img-fluid w-100" style={{ objectFit: "cover", minHeight: 350 }} />
                </div>
              </div>
              
              {/* Details and checklist */}
              <div className="col-12 col-md-7 text-start reveal-on-scroll delay-200">
                {content.subheading && <span className="section-label" style={{ color: "#f9580e" }}>{content.subheading}</span>}
                {content.heading && <h2 className="display-5 fw-extrabold mb-3 text-dark" style={{ fontFamily: "var(--sf)", letterSpacing: "-1px" }}>{content.heading}</h2>}
                <div className="accent-line-left mb-4" />
                {content.description && <p className="lead mb-4 text-muted" style={{ fontSize: "1.1rem" }}>{content.description}</p>}
                
                {c.features && Array.isArray(c.features) && (
                  <div className="crudex-software-features">
                    {c.features.map((feat: string, idx: number) => (
                      <div key={idx} className="crudex-software-feature-item">
                        <span className="fa-solid fa-circle-check text-orange" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                )}
                
                <div className="d-flex flex-wrap gap-3">
                  {content.buttons?.map((btn, i) => (
                    <a key={i} href={btn.url} target={btn.target ?? "_self"}
                      className="site-btn-primary hover-glow"
                      style={{ background: "#112347", borderColor: "#112347", color: "#ffffff", padding: "12px 30px", fontWeight: "700", borderRadius: "0px", textDecoration: "none", display: "inline-block" }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = "#f9580e"; e.currentTarget.style.borderColor = "#f9580e"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = "#112347"; e.currentTarget.style.borderColor = "#112347"; }}>
                      {btn.label} <span className="fas fa-chevron-right ms-1" style={{ fontSize: "11px" }}></span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      );
    }
  }

  return (
    <SectionWrapper content={content}>
      <div className="container py-4">
        <div className={`row align-items-center g-5 ${isRight ? "flex-row-reverse" : ""}`}>
          {content.imageUrl && (
            <div className="col-12 col-md-5 reveal-on-scroll">
              <div className="position-relative">
                <div style={{
                  position: "absolute", top: -15, left: isRight ? 15 : -15, right: isRight ? -15 : 15, bottom: 15,
                  border: "3px solid var(--sa)", borderRadius: 16, zIndex: -1
                }} />
                <div className="img-zoom-container shadow-lg" style={{ borderRadius: 16 }}>
                  <img src={content.imageUrl} alt={content.imageAlt ?? ""} className="img-fluid w-100" style={{ objectFit: "cover" }} />
                </div>
              </div>
            </div>
          )}
          <div className={`col-12 ${content.imageUrl ? "col-md-7" : ""} text-start reveal-on-scroll delay-200`}>
            {content.subheading && <span className="section-label">{content.subheading}</span>}
            {content.heading && <h2 className="display-5 fw-extrabold mb-3" style={{ letterSpacing: "-1px" }}>{content.heading}</h2>}
            <div className="accent-line-left" />
            {content.description && <p className="lead text-muted mb-4" style={{ fontSize: "1.1rem" }}>{content.description}</p>}
            {content.richText && (
              <div className="about-rich-text mb-4" dangerouslySetInnerHTML={{ __html: content.richText }} />
            )}
            <Buttons buttons={content.buttons} centered={false} />
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}

// ─── Services ──────────────────────────────────────────────────────────────────

export function ServicesSection({ content }: { content: SectionContent }) {
  const pathname = usePathname();
  const isCrudex = pathname?.includes("/crudex-controls");
  const cols = content.columns ?? 3;
  const c = content as any;

  if (isCrudex) {
    return (
      <section id="services" className="py-5 animate-fadeIn">
        <div className="container py-4">
          <div className="text-center mb-5 reveal-on-scroll">
            {content.subheading && <span className="section-label" style={{ color: "#f9580e" }}>{content.subheading}</span>}
            {content.heading && <h2 className="display-5 fw-extrabold text-dark" style={{ letterSpacing: "-1px", fontFamily: "var(--sf)" }}>{content.heading}</h2>}
            <div className="accent-line" style={{ background: "#f9580e" }} />
            {content.description && <p className="lead text-muted mt-2 mx-auto" style={{ maxWidth: 700 }}>{content.description}</p>}
          </div>

          <div className={`row g-4 row-cols-1 row-cols-md-2 row-cols-lg-3`}>
            {(content.items ?? []).map((item, i) => {
              const iconClass = getIconForTitle(item.title ?? "");
              const accent = (item as any).accent ?? "dark";
              return (
                <div key={i} className={`col reveal-on-scroll delay-${(i % 3) * 100}`}>
                  <div className={`crudex-service-card border-${accent}`}>
                    <div className={`mb-4 d-inline-flex align-items-center justify-content-center`}
                      style={{ color: accent === "green" ? "#22c55e" : accent === "orange" ? "#f9580e" : "#112347", fontSize: "40px" }}>
                      <i className={`fa-solid ${iconClass}`} />
                    </div>
                    <h4 className="fw-bold mb-2 text-dark" style={{ fontFamily: "var(--sf)", fontSize: "18px", letterSpacing: "0.2px" }}>{item.title}</h4>
                    <div className={`crudex-card-divider bg-${accent === "green" ? "green" : accent === "orange" ? "orange" : "dark"}`} />
                    <p className="text-muted small mb-4 flex-grow-1" style={{ lineHeight: 1.6, fontSize: "14px" }}>{item.description}</p>
                    {item.url && (
                      <a href={item.url} className="mt-auto fw-bold text-decoration-none d-inline-flex align-items-center gap-2"
                        style={{ color: accent === "green" ? "#22c55e" : accent === "orange" ? "#f9580e" : "#112347", fontSize: "13px", transition: "gap 0.2s" }}
                        onMouseEnter={(e) => { e.currentTarget.style.gap = "8px"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.gap = "4px"; }}>
                        EXPLORE <span style={{ fontSize: "14px", fontWeight: "bold" }}>→</span>
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {c.bannerText && (
            <div className="crudex-solutions-banner reveal-on-scroll delay-300">
              <p className="crudex-solutions-banner-text">{c.bannerText}</p>
              {c.bannerBtnLabel && (
                <a href={c.bannerBtnUrl ?? "#contact"} className="site-btn-primary hover-glow"
                  style={{ background: "#f9580e", borderColor: "#f9580e", color: "#ffffff", padding: "10px 24px", fontWeight: "700", borderRadius: "0px", textDecoration: "none" }}>
                  {c.bannerBtnLabel}
                </a>
              )}
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <SectionWrapper content={content}>
      <div className="container py-4">
        <div className="text-center mb-5 reveal-on-scroll">
          {content.subheading && <span className="section-label">{content.subheading}</span>}
          {content.heading && <h2 className="display-5 fw-extrabold text-dark" style={{ letterSpacing: "-1px", fontFamily: "var(--sf)" }}>{content.heading}</h2>}
          <div className="accent-line" />
          {content.description && <p className="lead text-muted mt-2 mx-auto" style={{ maxWidth: 700 }}>{content.description}</p>}
        </div>
        <div className={`row g-4 row-cols-1 row-cols-md-${Math.min(cols, 2)} row-cols-lg-${cols}`}>
          {(content.items ?? []).map((item, i) => {
            return (
              <div key={i} className={`col reveal-on-scroll delay-${(i % 4) * 100}`}>
                <div className="premium-card h-100 p-4 d-flex flex-column" style={{ background: "#ffffff" }}>
                  {item.imageUrl && (
                    <div className="mb-4 text-center">
                      <img src={item.imageUrl} alt={item.title ?? ""} className="rounded-3 shadow-sm" style={{ width: 64, height: 64, objectFit: "cover" }} />
                    </div>
                  )}
                  {item.icon && !item.imageUrl && (
                    <div className="mb-4 d-inline-flex align-items-center justify-content-center rounded-circle bg-light" style={{ width: 64, height: 64, fontSize: 32 }}>
                      {item.icon}
                    </div>
                  )}
                  {item.title && <h4 className="fw-bold mb-3">{item.title}</h4>}
                  {item.description && <p className="text-muted small mb-4 flex-grow-1" style={{ lineHeight: 1.6 }}>{item.description}</p>}
                  {item.url && (
                    <a href={item.url} className="mt-auto fw-bold text-decoration-none d-inline-flex align-items-center gap-1 site-text-primary"
                      style={{ transition: "gap 0.2s" }}
                      onMouseEnter={(e) => { e.currentTarget.style.gap = "6px"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.gap = "4px"; }}>
                      Learn More <span>→</span>
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <Buttons buttons={content.buttons} />
      </div>
    </SectionWrapper>
  );
}

// ─── Stats ─────────────────────────────────────────────────────────────────────

export function StatsSection({ content }: { content: SectionContent }) {
  const pathname = usePathname();
  const isCrudex = pathname?.includes("/crudex-controls");

  if (isCrudex && (content as any).promoterName) {
    const pName = (content as any).promoterName;
    const pRole = (content as any).promoterRole ?? "Promoter";
    const pText = (content as any).promoterText ?? "";
    const getInitialsLocal = (n: string) => {
      const parts = n.replace(/^(mr\.|mrs\.|ms\.|dr\.|prof\.)\s+/i, "").split(/\s+/);
      const initials = parts.map(p => p[0]).filter(Boolean).join("");
      return initials.slice(0, 2).toUpperCase();
    };
    
    return (
      <section className="py-5 animate-fadeIn">
        <div className="container">
          <div className="crudex-stats-promoter-box crudex-slant-br p-5 shadow-lg">
            <div className="row align-items-center g-4">
              {/* Promoter Profile */}
              <div className="col-12 col-md-6 text-start d-flex align-items-center gap-4">
                <div className="rounded-circle text-white d-flex align-items-center justify-content-center fw-bold shadow-sm"
                  style={{
                    width: 72, height: 72, minWidth: 72, fontSize: 24,
                    background: "linear-gradient(135deg, #f9580e 0%, #22c55e 100%)",
                    border: "3px solid rgba(255,255,255,0.2)"
                  }}>
                  {getInitialsLocal(pName)}
                </div>
                <div>
                  <h4 className="fw-bold mb-1 text-white" style={{ fontSize: "20px", fontFamily: "var(--sf)" }}>{pName}</h4>
                  <p className="text-white-50 small mb-3 fw-semibold text-uppercase" style={{ letterSpacing: 1 }}>{pRole}</p>
                  <p className="small mb-0" style={{ opacity: 0.85, lineHeight: 1.6, fontStyle: "italic" }}>"{pText}"</p>
                </div>
              </div>
              
              {/* Divider (Desktop only) */}
              <div className="col-md-1 d-none d-md-block d-flex justify-content-center">
                <div className="crudex-stats-divider" />
              </div>
              
              {/* Stats Counters */}
              <div className="col-12 col-md-5">
                <div className="row g-4 text-center justify-content-center">
                  {(content.stats ?? []).map((stat, i) => (
                    <div key={i} className="col-4">
                      <div className="display-6 fw-extrabold text-white mb-2" style={{ fontFamily: "var(--sf)", letterSpacing: "-0.5px" }}>
                        {stat.value}{stat.suffix}
                      </div>
                      <div className="text-white-50 small text-uppercase fw-semibold" style={{ fontSize: "10px", letterSpacing: "0.5px" }}>
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (isCrudex && (!content.heading && !content.subheading)) {
    return (
      <section className="py-3 border-top border-bottom bg-white" style={{ borderColor: "#e5e7eb" }}>
        <div className="container">
          <div className="row justify-content-center align-items-center py-2">
            {(content.stats ?? []).map((stat, i) => {
              let iconClass = "fa-shield-halved";
              if (stat.label?.toLowerCase().includes("technology")) iconClass = "fa-microchip";
              if (stat.label?.toLowerCase().includes("expertise")) iconClass = "fa-gears";
              if (stat.label?.toLowerCase().includes("solutions")) iconClass = "fa-leaf";
              
              return (
                <div key={i} className={`col-12 col-sm-6 col-md-3 d-flex align-items-center justify-content-center py-2 ${i < 3 ? "border-end-md" : ""}`}
                  style={{ gap: "16px" }}>
                  <div style={{ color: "#374151", fontSize: "28px" }}>
                    <i className={`fa-solid ${iconClass}`}></i>
                  </div>
                  <div style={{ fontWeight: 700, color: "#1f2937", fontSize: "14px", lineHeight: "1.2", textAlign: "left" }}>
                    {stat.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  return (
    <SectionWrapper content={content}>
      <div className="container py-4">
        {(content.heading || content.subheading) && (
          <div className="text-center mb-5 reveal-on-scroll">
            {content.subheading && <span className="section-label">{content.subheading}</span>}
            {content.heading && <h2 className="display-6 fw-extrabold text-white">{content.heading}</h2>}
            <div className="accent-line" style={{ background: "#fff" }} />
          </div>
        )}
        <div className="row g-4 text-center justify-content-center">
          {(content.stats ?? []).map((stat, i) => (
            <div key={i} className={`col-6 col-md-3 reveal-on-scroll delay-${i * 100}`}>
              <div className="stat-box">
                {stat.icon && <div className="mb-3 fs-1 text-white opacity-75">{stat.icon}</div>}
                <div className="display-4 fw-extrabold mb-2 gradient-text" style={{ filter: "brightness(1.5)" }}>
                  {stat.prefix}{stat.value}{stat.suffix}
                </div>
                <div className="text-white fw-medium" style={{ opacity: 0.9, letterSpacing: 0.5, fontSize: 14 }}>{stat.label}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
}

// ─── Gallery ───────────────────────────────────────────────────────────────────

export function GallerySection({ content }: { content: SectionContent }) {
  const [lightbox, setLightbox] = useState<string | null>(null);
  const cols = content.columns ?? 3;

  return (
    <SectionWrapper content={content}>
      <div className="container py-4">
        <div className="text-center mb-5 reveal-on-scroll">
          {content.subheading && <span className="section-label">{content.subheading}</span>}
          {content.heading && <h2 className="display-5 fw-extrabold" style={{ letterSpacing: "-1px" }}>{content.heading}</h2>}
          <div className="accent-line" />
          {content.description && <p className="lead text-muted mt-2 mx-auto" style={{ maxWidth: 700 }}>{content.description}</p>}
        </div>
        <div className={`row g-4 row-cols-1 row-cols-sm-2 row-cols-md-${Math.min(cols, 3)} row-cols-lg-${cols}`}>
          {(content.gallery ?? []).map((img, i) => (
            <div key={i} className={`col reveal-on-scroll delay-${(i % 4) * 100}`}>
              <div className="premium-card h-100" style={{ cursor: "pointer" }} onClick={() => setLightbox(img.url)}>
                <div className="img-zoom-container" style={{ borderRadius: "16px 16px 0 0", height: 260 }}>
                  <img src={img.url} alt={img.alt ?? ""} className="w-100 h-100" style={{ objectFit: "cover" }} />
                </div>
                {img.caption && (
                  <div className="p-3 bg-white text-center border-top">
                    <p className="text-muted mb-0 small fw-semibold">{img.caption}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
      {lightbox && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.95)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(8px)" }}
          onClick={() => setLightbox(null)}>
          <div className="position-relative">
            <button className="position-absolute bg-white border-0 rounded-circle text-dark" style={{ top: -45, right: 0, width: 36, height: 36, fontWeight: "bold" }}>✕</button>
            <img src={lightbox} alt="" style={{ maxWidth: "90vw", maxHeight: "85vh", objectFit: "contain", borderRadius: 12 }} />
          </div>
        </div>
      )}
    </SectionWrapper>
  );
}

// ─── FAQ ───────────────────────────────────────────────────────────────────────

export function FAQSection({ content }: { content: SectionContent }) {
  const pathname = usePathname();
  const isCrudex = pathname?.includes("/crudex-controls");
  const [open, setOpen] = useState<number | null>(null);

  if (isCrudex) {
    return (
      <section id="faq" className="py-5 bg-white" style={{ color: "#111827" }}>
        <div className="container py-4">
          <div className="text-center mb-5 reveal-on-scroll">
            {content.subheading && <span className="section-label" style={{ color: "#f9580e" }}>{content.subheading}</span>}
            {content.heading && <h2 className="display-5 fw-extrabold text-dark" style={{ fontFamily: "var(--sf)", letterSpacing: "-1px" }}>{content.heading}</h2>}
            <div className="accent-line" style={{ background: "#f9580e" }} />
          </div>

          <div className="row g-5 align-items-stretch">
            {/* Left image column */}
            <div className="col-12 col-md-5 reveal-on-scroll">
              <div className="crudex-faq-img-col">
                {content.imageUrl && (
                  <img src={content.imageUrl} alt="" className="crudex-faq-img" />
                )}
              </div>
            </div>

            {/* Right Accordion column */}
            <div className="col-12 col-md-7 text-start reveal-on-scroll delay-200">
              <div className="accordion">
                {(content.faqs ?? []).map((faq, i) => (
                  <div key={i} className="custom-accordion-item" style={{ borderBottom: "1px solid #e5e7eb" }}>
                    <button className="w-100 text-start py-4 fw-bold d-flex justify-content-between align-items-center border-0"
                      style={{ background: "none", cursor: "pointer", fontSize: "1.05rem", color: "#1f2937", padding: "1.25rem 0" }}
                      onClick={() => setOpen(open === i ? null : i)}>
                      <span className={open === i ? "text-orange" : "text-dark"}>{faq.question}</span>
                      <span style={{ transition: "transform 0.3s", transform: open === i ? "rotate(180deg)" : "none", color: "#f9580e" }}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="6 9 12 15 18 9"></polyline>
                        </svg>
                      </span>
                    </button>
                    {open === i && (
                      <div className="pb-4 text-muted" style={{ lineHeight: 1.7, fontSize: "0.95rem", animation: "fadeIn 0.3s ease" }}>
                        {faq.answer}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <SectionWrapper content={content}>
      <div className="container py-4" style={{ maxWidth: 850 }}>
        <div className="text-center mb-5 reveal-on-scroll">
          {content.subheading && <span className="section-label">{content.subheading}</span>}
          {content.heading && <h2 className="display-5 fw-extrabold" style={{ letterSpacing: "-1px" }}>{content.heading}</h2>}
          <div className="accent-line" />
          {content.description && <p className="lead text-muted mt-2">{content.description}</p>}
        </div>
        <div className="accordion reveal-on-scroll delay-100">
          {(content.faqs ?? []).map((faq, i) => (
            <div key={i} className="custom-accordion-item">
              <button className="w-100 text-start p-4 fw-bold d-flex justify-content-between align-items-center border-0"
                style={{ background: "none", cursor: "pointer", fontSize: "1.1rem" }}
                onClick={() => setOpen(open === i ? null : i)}>
                <span className={open === i ? "site-text-primary" : ""}>{faq.question}</span>
                <span style={{ transition: "transform 0.3s", transform: open === i ? "rotate(180deg)" : "none", color: "var(--sa)" }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </span>
              </button>
              {open === i && (
                <div className="px-4 pb-4 text-muted" style={{ lineHeight: 1.7, fontSize: "0.95rem", animation: "fadeIn 0.3s ease" }}>
                  {faq.answer}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
}

// ─── Testimonials ──────────────────────────────────────────────────────────────

export function TestimonialsSection({ content }: { content: SectionContent }) {
  const pathname = usePathname();
  const isCrudex = pathname?.includes("/crudex-controls");

  if (isCrudex) {
    const items = content.testimonials ?? [];
    const leftTestimonial = items[0];
    const rightTestimonial = items[1];

    return (
      <section className="py-5 bg-light" style={{ color: "#111827" }}>
        <div className="container py-4">
          <div className="text-center mb-5 reveal-on-scroll">
            {content.subheading && <span className="section-label" style={{ color: "#f9580e" }}>{content.subheading}</span>}
            {content.heading && <h2 className="display-5 fw-extrabold text-dark" style={{ fontFamily: "var(--sf)", letterSpacing: "-1px" }}>{content.heading}</h2>}
            <div className="accent-line" style={{ background: "#f9580e" }} />
          </div>

          <div className="row g-4 align-items-center">
            {/* Left Testimonial */}
            <div className="col-12 col-md-5 col-lg-4 text-start reveal-on-scroll">
              {leftTestimonial && (
                <div className="premium-card p-4 bg-white shadow-sm h-100" style={{ border: "1px solid #e5e7eb", minHeight: "260px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                  <div>
                    <div className="text-warning mb-3">{"★".repeat(leftTestimonial.rating ?? 5)}</div>
                    <p className="text-muted fst-italic mb-4" style={{ fontSize: "14px", lineHeight: "1.6" }}>"{leftTestimonial.quote}"</p>
                  </div>
                  <div className="d-flex align-items-center gap-3">
                    {leftTestimonial.avatar && (
                      <img src={leftTestimonial.avatar} alt={leftTestimonial.name} className="rounded-circle" style={{ width: 44, height: 44, objectFit: "cover" }} />
                    )}
                    <div>
                      <div className="fw-bold text-dark" style={{ fontSize: "14px" }}>{leftTestimonial.name}</div>
                      <div className="text-muted small" style={{ fontSize: "12px" }}>{leftTestimonial.role}, {leftTestimonial.company}</div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Center Image Column */}
            <div className="col-12 col-md-2 col-lg-4 reveal-on-scroll delay-100">
              <div className="crudex-testimonial-img-col">
                {(content as any).centerImageUrl && (
                  <img src={(content as any).centerImageUrl} alt="Client operations" className="crudex-testimonial-center-img" />
                )}
                <div className="crudex-testimonial-play-btn" onClick={() => window.location.href = "#contact"}>
                  <i className="fa-solid fa-play" />
                </div>
              </div>
            </div>

            {/* Right Testimonial */}
            <div className="col-12 col-md-5 col-lg-4 text-start reveal-on-scroll delay-200">
              {rightTestimonial && (
                <div className="premium-card p-4 bg-white shadow-sm h-100" style={{ border: "1px solid #e5e7eb", minHeight: "260px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                  <div>
                    <div className="text-warning mb-3">{"★".repeat(rightTestimonial.rating ?? 5)}</div>
                    <p className="text-muted fst-italic mb-4" style={{ fontSize: "14px", lineHeight: "1.6" }}>"{rightTestimonial.quote}"</p>
                  </div>
                  <div className="d-flex align-items-center gap-3">
                    {rightTestimonial.avatar && (
                      <img src={rightTestimonial.avatar} alt={rightTestimonial.name} className="rounded-circle" style={{ width: 44, height: 44, objectFit: "cover" }} />
                    )}
                    <div>
                      <div className="fw-bold text-dark" style={{ fontSize: "14px" }}>{rightTestimonial.name}</div>
                      <div className="text-muted small" style={{ fontSize: "12px" }}>{rightTestimonial.role}, {rightTestimonial.company}</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <SectionWrapper content={content}>
      <div className="container py-4">
        <div className="text-center mb-5 reveal-on-scroll">
          {content.subheading && <span className="section-label">{content.subheading}</span>}
          {content.heading && <h2 className="display-5 fw-extrabold" style={{ letterSpacing: "-1px" }}>{content.heading}</h2>}
          <div className="accent-line" />
        </div>
        <div className="row g-4">
          {(content.testimonials ?? []).map((t, i) => (
            <div key={i} className={`col-12 col-md-4 reveal-on-scroll delay-${i * 100}`}>
              <div className="premium-card h-100 p-4 d-flex flex-column" style={{ background: "#ffffff", position: "relative" }}>
                <div style={{ position: "absolute", top: 15, right: 25, fontSize: "5rem", color: "rgba(0,0,0,0.05)", fontFamily: "serif", lineHeight: 1 }}>“</div>
                {t.rating && (
                  <div className="mb-3 text-warning">
                    {"★".repeat(t.rating)}{"☆".repeat(5 - t.rating)}
                  </div>
                )}
                <p className="text-muted fst-italic mb-4 flex-grow-1" style={{ lineHeight: 1.6, zIndex: 1 }}>"{t.quote}"</p>
                <div className="d-flex align-items-center gap-3 mt-auto">
                  {t.avatar ? (
                    <div className="rounded-circle p-1" style={{ background: "linear-gradient(135deg, var(--sp) 0%, var(--sa) 100%)" }}>
                      <img src={t.avatar} alt={t.name} className="rounded-circle bg-white" style={{ width: 44, height: 44, objectFit: "cover", display: "block" }} />
                    </div>
                  ) : (
                    <div className="rounded-circle text-white d-flex align-items-center justify-content-center fw-bold site-bg-primary shadow-sm" style={{ width: 48, height: 48, fontSize: 18 }}>
                      {t.name[0]}
                    </div>
                  )}
                  <div>
                    <div className="fw-bold text-dark">{t.name}</div>
                    {(t.role || t.company) && (
                      <div className="text-muted small fw-medium">{[t.role, t.company].filter(Boolean).join(", ")}</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
}

// ─── CTA ───────────────────────────────────────────────────────────────────────

export function CTASection({ content }: { content: SectionContent }) {
  const pathname = usePathname();
  const isCrudex = pathname?.includes("/crudex-controls");

  if (isCrudex && content.heading?.toLowerCase().includes("strategy")) {
    return (
      <section className="py-5 animate-fadeIn">
        <div className="container py-2">
          <div className="crudex-strategy-cta border shadow-sm p-4 d-flex flex-column flex-md-row align-items-center justify-content-between gap-4">
            <h4 className="fw-extrabold mb-0 text-dark text-start" style={{ fontFamily: "var(--sf)", fontSize: "22px", letterSpacing: "-0.5px" }}>
              {content.heading}
            </h4>
            <div>
              {content.buttons?.map((btn, i) => (
                <a key={i} href={btn.url} target={btn.target ?? "_self"}
                  className="site-btn-primary hover-glow"
                  style={{
                    background: "#112347",
                    borderColor: "#112347",
                    color: "#ffffff",
                    padding: "12px 30px",
                    fontWeight: "700",
                    borderRadius: "0px",
                    textDecoration: "none",
                    display: "inline-block",
                    transition: "all 0.3s"
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "#f9580e"; e.currentTarget.style.borderColor = "#f9580e"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "#112347"; e.currentTarget.style.borderColor = "#112347"; }}>
                  {btn.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (isCrudex) {
    return (
      <section className="crudex-let-build-section reveal-on-scroll">
        <div className="crudex-let-build-wrapper">
          {/* Left side text and buttons */}
          <div className="crudex-let-build-text-col">
            {content.subheading && (
              <span className="section-label mb-2" style={{ color: "#f9580e" }}>{content.subheading}</span>
            )}
            <h2 className="display-5 fw-extrabold mb-4 text-white" style={{ fontFamily: "var(--sf)", letterSpacing: "-1px" }}>
              {content.heading}
            </h2>
            {content.description && (
              <p className="lead text-white-50 mb-4" style={{ fontSize: "16px", lineHeight: "1.6" }}>
                {content.description}
              </p>
            )}
            <div className="d-flex justify-content-start gap-3">
              {content.buttons?.map((btn, i) => (
                <a key={i} href={btn.url} target={btn.target ?? "_self"}
                  className="site-btn-primary hover-glow"
                  style={{
                    background: "#f9580e",
                    borderColor: "#f9580e",
                    color: "#ffffff",
                    padding: "12px 30px",
                    fontWeight: "700",
                    borderRadius: "0px",
                    textDecoration: "none",
                    display: "inline-block",
                    transition: "all 0.3s"
                  }}>
                  {btn.label} <span className="fas fa-chevron-right ms-1" style={{ fontSize: "11px" }}></span>
                </a>
              ))}
            </div>
          </div>

          {/* Right side slanted image */}
          <div className="crudex-let-build-img-col">
            {content.imageUrl && (
              <img src={content.imageUrl} alt="" className="crudex-let-build-img" />
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <SectionWrapper content={content} className="py-0">
      <div className="container py-5 text-center reveal-on-scroll" style={{ position: "relative" }}>
        
        {/* Dynamic Glass CTA Card layout */}
        <div className="glass-card-dark p-5 shadow-lg mx-auto" style={{ maxWidth: 950 }}>
          {content.subheading && (
            <span className="section-label" style={{ color: "var(--sa)" }}>{content.subheading}</span>
          )}
          {content.heading && (
            <h2 className="display-4 fw-extrabold text-white mb-3" style={{ letterSpacing: "-1px" }}>{content.heading}</h2>
          )}
          {content.description && (
            <p className="lead text-white-50 mb-4 mx-auto" style={{ maxWidth: 700, fontSize: "1.15rem", lineHeight: 1.6 }}>{content.description}</p>
          )}
          <div className="d-flex flex-wrap gap-3 justify-content-center mt-4">
            {content.buttons?.map((btn, i) => (
              <a key={i} href={btn.url} target={btn.target ?? "_self"}
                className={`site-btn-${btn.style === "outline" ? "outline" : btn.style === "secondary" ? "accent" : "primary"} hover-glow shadow-sm`}
                style={{
                  border: btn.style === "outline" ? "2px solid rgba(255,255,255,0.4)" : undefined,
                  color: btn.style === "outline" ? "#fff" : undefined
                }}>
                {btn.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}

// ─── Contact Form ──────────────────────────────────────────────────────────────

export function ContactFormSection({ content, websiteId }: { content: SectionContent; websiteId: string }) {
  const isCrudex = typeof window !== "undefined" && window.location.pathname.includes("/crudex-controls");

  if (isCrudex) {
    return (
      <SectionWrapper content={content} id="contact">
        <div className="container py-4">
          {/* Top row: details and map */}
          <div className="row justify-content-center contact-block align-items-stretch mb-5">
            {/* Address details */}
            <div className="col-12 col-md-5 contact-left text-start reveal-on-scroll">
              <h3 className="font-weight-bold mb-md-5 mb-4 text-dark" style={{ fontSize: "28px", fontWeight: "bold" }}>Get in touch with us</h3>
              <div className="cont-details d-flex flex-column gap-4">
                <div className="d-flex contact-grid">
                  <div className="cont-left text-center mr-3" style={{ minWidth: "30px" }}>
                    <span className="fas fa-location-dot fa-lg" style={{ color: "rgb(249, 88, 14)", fontSize: "20px" }}></span>
                  </div>
                  <div className="cont-right">
                    <h6 style={{ fontSize: "18px", fontWeight: 600, marginBottom: "8px", color: "#060606" }}>Company Address</h6>
                    <p style={{ color: "#707070", fontSize: "15px", lineHeight: "24px" }}>
                      10 Desai Apt. , Opp Dev Commercial Centre, Vadodara-390021
                    </p>
                  </div>
                </div>

                <div className="d-flex contact-grid">
                  <div className="cont-left text-center mr-3" style={{ minWidth: "30px" }}>
                    <span className="fa fa-phone" style={{ color: "rgb(249, 88, 14)", fontSize: "20px" }}></span>
                  </div>
                  <div className="cont-right">
                    <h6 style={{ fontSize: "18px", fontWeight: 600, marginBottom: "8px", color: "#060606" }}>Call Us</h6>
                    <p style={{ color: "#707070", fontSize: "15px", lineHeight: "24px", marginBottom: "4px" }}>
                      <a href="tel:+918000118085" style={{ color: "#707070", textDecoration: "none" }}>(+91) 80001-18085</a>
                    </p>
                    <p style={{ color: "#707070", fontSize: "15px", lineHeight: "24px", marginBottom: 0 }}>
                      <a href="tel:+918000718085" style={{ color: "#707070", textDecoration: "none" }}>(+91) 80007-18085</a>
                    </p>
                  </div>
                </div>

                <div className="d-flex contact-grid">
                  <div className="cont-left text-center mr-3" style={{ minWidth: "30px" }}>
                    <span className="fa fa-envelope-open" style={{ color: "rgb(249, 88, 14)", fontSize: "20px" }}></span>
                  </div>
                  <div className="cont-right">
                    <h6 style={{ fontSize: "18px", fontWeight: 600, marginBottom: "8px", color: "#060606" }}>Email Us</h6>
                    <p style={{ color: "#707070", fontSize: "15px", lineHeight: "24px" }}>
                      <a href="mailto:crudexcontrols@gmail.com" style={{ color: "#707070", textDecoration: "none" }}>crudexcontrols@gmail.com</a>
                    </p>
                  </div>
                </div>

                <div className="d-flex contact-grid">
                  <div className="cont-left text-center mr-3" style={{ minWidth: "30px" }}>
                    <span className="fa fa-headphones" style={{ color: "rgb(249, 88, 14)", fontSize: "20px" }}></span>
                  </div>
                  <div className="cont-right">
                    <h6 style={{ fontSize: "18px", fontWeight: 600, marginBottom: "8px", color: "#060606" }}>WeChat</h6>
                    <p style={{ color: "#707070", fontSize: "15px", lineHeight: "24px" }}>
                      <a href="tel:+918000118085" style={{ color: "#707070", textDecoration: "none" }}>(+91)-8000118085</a>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Map iframe */}
            <div className="col-12 col-md-7 mt-md-0 mt-4 reveal-on-scroll">
              <div className="map-iframe w-100 h-100" style={{ minHeight: 350 }}>
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3691.0620156455893!2d73.14153627533588!3d22.313494242417004!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395fc900598ce785%3A0xd11d2a0afe572349!2sCrudex%20Controls%20Pvt.%20Ltd.!5e0!3m2!1sen!2sin!4v1729593378558!5m2!1sen!2sin"
                  width="100%"
                  height="100%"
                  style={{ border: "10px solid #fff", boxShadow: "0px 5px 10px 0px rgba(0,0,0,0.06)", minHeight: 350 }}
                  allowFullScreen
                  loading="lazy"
                />
              </div>
            </div>
          </div>

          {/* Bottom row: Form */}
          <div className="contact-form-sec pt-5 mt-md-5">
            <div className="title-heading-w3 text-center mx-auto mb-5 pb-sm-4" style={{ maxWidth: 600 }}>
              <h3 className="title-style" style={{ fontSize: "32px", fontWeight: "bold", color: "#060606" }}>
                We will Answer all your <span style={{ color: "rgb(249, 88, 14)" }}>Queries</span>
              </h3>
            </div>
            <div className="row contact-block align-items-center">
              <div className="col-md-9 mt-md-0 mt-4 pl-lg-4 m-auto reveal-on-scroll">
                {content.form ? (
                  <DynamicForm form={content.form} websiteId={websiteId} className="signin-form" />
                ) : (
                  <div className="alert alert-warning text-center">No form configured for this section.</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </SectionWrapper>
    );
  }

  return (
    <SectionWrapper content={content} id="contact">
      <div className="container py-4">
        <div className="row justify-content-center g-5">
          {/* Left info column */}
          <div className="col-12 col-lg-5 text-start reveal-on-scroll">
            {content.subheading && <span className="section-label">{content.subheading}</span>}
            {content.heading && <h2 className="display-5 fw-extrabold mb-3" style={{ letterSpacing: "-1px" }}>{content.heading}</h2>}
            <div className="accent-line-left" />
            {content.description && <p className="lead text-muted mb-4">{content.description}</p>}
            
            {(content as any).contactInfo && Array.isArray((content as any).contactInfo) && (
              <div className="d-flex flex-column gap-3 mt-4">
                {((content as any).contactInfo as any[]).map((info, i) => (
                  <div key={i} className="d-flex align-items-center gap-3 p-3 border rounded-3 bg-white">
                    <span style={{ fontSize: 24 }}>{info.icon}</span>
                    <div>
                      <div className="text-muted small fw-semibold">{info.label}</div>
                      <div className="fw-bold">{info.value}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {/* Right form column */}
          <div className="col-12 col-lg-6 reveal-on-scroll delay-200">
            <div className="premium-card p-4 p-md-5 bg-white shadow-lg" style={{ borderRadius: 20 }}>
              {content.form ? (
                <DynamicForm form={content.form} websiteId={websiteId} />
              ) : (
                <div className="alert alert-warning text-center">No form configured for this section.</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}

// ─── Team ──────────────────────────────────────────────────────────────────────

export function TeamSection({ content }: { content: SectionContent }) {
  const cols = content.columns ?? 4;
  
  const getInitials = (name: string) => {
    const parts = name.replace(/^(mr\.|mrs\.|ms\.|dr\.|prof\.)\s+/i, "").split(/\s+/);
    const initials = parts.map(p => p[0]).filter(Boolean).join("");
    return initials.slice(0, 2).toUpperCase();
  };

  return (
    <SectionWrapper content={content}>
      <div className="container py-4">
        <div className="text-center mb-5 reveal-on-scroll">
          {content.subheading && <span className="section-label">{content.subheading}</span>}
          {content.heading && <h2 className="display-5 fw-extrabold text-dark" style={{ letterSpacing: "-1px", fontFamily: "var(--sf)" }}>{content.heading}</h2>}
          <div className="accent-line" />
          {content.description && <p className="lead text-muted mt-2 mx-auto" style={{ maxWidth: 700 }}>{content.description}</p>}
        </div>
        <div className={`row g-4 row-cols-2 row-cols-md-${Math.min(cols, 3)} row-cols-lg-${cols} justify-content-center`}>
          {(content.team ?? []).map((member, i) => (
            <div key={i} className={`col text-center reveal-on-scroll delay-${(i % 4) * 100}`}>
              <div className="premium-card h-100 p-4" style={{ background: "#ffffff" }}>
                <div className="img-zoom-container mx-auto mb-4 rounded-circle shadow-sm" style={{ width: 120, height: 120, border: "3px solid #fff", overflow: "hidden" }}>
                  {member.imageUrl ? (
                    <img src={member.imageUrl} alt={member.name} className="w-100 h-100" style={{ objectFit: "cover" }} />
                  ) : (
                    <div className="w-100 h-100 text-white d-flex align-items-center justify-content-center fw-bold site-bg-primary" style={{ fontSize: 36 }}>
                      {getInitials(member.name)}
                    </div>
                  )}
                </div>
                <h4 className="fw-bold mb-2 text-dark" style={{ fontFamily: "var(--sf)" }}>{member.name}</h4>
                {member.role && <p className="small mb-3 text-uppercase fw-semibold site-text-primary" style={{ letterSpacing: 1, fontSize: 12 }}>{member.role}</p>}
                {member.bio && <p className="text-muted small mb-0" style={{ lineHeight: 1.6 }}>{member.bio}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
}

// ─── Timeline ──────────────────────────────────────────────────────────────────

export function TimelineSection({ content }: { content: SectionContent }) {
  return (
    <SectionWrapper content={content}>
      <div className="container py-4" style={{ maxWidth: 850 }}>
        <div className="text-center mb-5 reveal-on-scroll">
          {content.subheading && <span className="section-label">{content.subheading}</span>}
          {content.heading && <h2 className="display-5 fw-extrabold" style={{ letterSpacing: "-1px" }}>{content.heading}</h2>}
          <div className="accent-line" />
        </div>
        <div className="timeline reveal-on-scroll delay-100" style={{ position: "relative" }}>
          {/* Vertical central bar */}
          <div style={{ position: "absolute", left: 22, top: 22, bottom: 22, width: 2, background: "linear-gradient(to bottom, var(--sp) 0%, var(--sa) 100%)", opacity: 0.3 }} />
          
          {(content.timeline ?? []).map((item, i) => (
            <div key={i} className="d-flex gap-4 mb-4 position-relative">
              <div className="d-flex flex-column align-items-center z-3">
                <div className="rounded-circle text-white d-flex align-items-center justify-content-center fw-bold shadow-sm"
                  style={{
                    width: 46, height: 46, minWidth: 46, fontSize: 13,
                    background: "linear-gradient(135deg, var(--sp) 0%, var(--sa) 100%)",
                    border: "3px solid #fff"
                  }}>
                  {item.year ?? (i + 1)}
                </div>
              </div>
              <div className="premium-card p-4 flex-grow-1 bg-white">
                <h4 className="fw-bold mb-2 text-dark">{item.title}</h4>
                {item.description && <p className="text-muted mb-0" style={{ lineHeight: 1.6, fontSize: "0.95rem" }}>{item.description}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
}

// ─── Blog List ─────────────────────────────────────────────────────────────────

export function BlogListSection({ content }: { content: SectionContent }) {
  const pathname = usePathname();
  const isCrudex = pathname?.includes("/crudex-controls");

  if (isCrudex) {
    return (
      <section className="py-5 bg-white" style={{ color: "#111827" }}>
        <div className="container py-4">
          {/* Custom Header Row */}
          <div className="crudex-blog-header reveal-on-scroll">
            <div className="crudex-blog-header-title">
              {content.subheading && <span className="section-label" style={{ color: "#f9580e" }}>{content.subheading}</span>}
              {content.heading && <h2 className="display-5 fw-extrabold text-dark mb-0" style={{ fontFamily: "var(--sf)", letterSpacing: "-1px" }}>{content.heading}</h2>}
            </div>
            <div className="crudex-blog-header-btn">
              <a href="/site/crudex-controls/blog" className="site-btn-primary hover-glow"
                style={{ background: "#f9580e", borderColor: "#f9580e", color: "#ffffff", padding: "12px 30px", fontWeight: "700", borderRadius: "0px", textDecoration: "none" }}>
                VIEW ALL BLOGS <span className="fas fa-arrow-right ms-1"></span>
              </a>
            </div>
          </div>

          <div className="row g-4">
            {(content.items ?? []).map((post, i) => (
              <div key={i} className={`col-12 col-md-4 reveal-on-scroll delay-${(i % 3) * 100}`}>
                <div className="premium-card h-100 d-flex flex-column bg-white" style={{ border: "1px solid #e5e7eb" }}>
                  {post.imageUrl && (
                    <div className="img-zoom-container" style={{ height: 220, borderRadius: "0px" }}>
                      <img src={post.imageUrl} alt={post.title ?? ""} className="w-100 h-100" style={{ objectFit: "cover" }} />
                    </div>
                  )}
                  <div className="card-body p-4 d-flex flex-column flex-grow-1 text-start">
                    {post.badge && (
                      <span className="badge align-self-start mb-3" style={{ background: "rgba(249, 88, 14, 0.1)", color: "#f9580e", fontSize: 11, padding: "5px 12px", borderRadius: 0, fontWeight: "700" }}>
                        {post.badge}
                      </span>
                    )}
                    {post.title && <h4 className="fw-bold mb-3 text-dark" style={{ lineHeight: 1.4, fontSize: "18px", fontFamily: "var(--sf)" }}>{post.title}</h4>}
                    {post.description && <p className="text-muted small mb-4 flex-grow-1" style={{ lineHeight: 1.6 }}>{post.description}</p>}
                    {post.url && (
                      <a href={post.url} className="mt-auto fw-bold text-decoration-none d-inline-flex align-items-center gap-2"
                        style={{ color: "#f9580e", fontSize: "13px", transition: "gap 0.2s" }}
                        onMouseEnter={(e) => { e.currentTarget.style.gap = "8px"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.gap = "4px"; }}>
                        READ ARTICLE <span style={{ fontSize: "14px", fontWeight: "bold" }}>→</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <SectionWrapper content={content}>
      <div className="container py-4">
        <div className="text-center mb-5 reveal-on-scroll">
          {content.subheading && <span className="section-label">{content.subheading}</span>}
          {content.heading && <h2 className="display-5 fw-extrabold" style={{ letterSpacing: "-1px" }}>{content.heading}</h2>}
          <div className="accent-line" />
        </div>
        <div className="row g-4">
          {(content.items ?? []).map((post, i) => (
            <div key={i} className={`col-12 col-md-4 reveal-on-scroll delay-${(i % 3) * 100}`}>
              <div className="premium-card h-100 d-flex flex-column bg-white">
                {post.imageUrl && (
                  <div className="img-zoom-container" style={{ height: 220, borderRadius: "16px 16px 0 0" }}>
                    <img src={post.imageUrl} alt={post.title ?? ""} className="w-100 h-100" style={{ objectFit: "cover" }} />
                  </div>
                )}
                <div className="card-body p-4 d-flex flex-column flex-grow-1">
                  {post.badge && (
                    <span className="badge align-self-start mb-3" style={{ background: "rgba(var(--sp-rgb, 32, 107, 196), 0.1)", color: "var(--sp)", fontSize: 11, padding: "5px 12px", borderRadius: 20 }}>
                      {post.badge}
                    </span>
                  )}
                  {post.title && <h4 className="fw-bold mb-3" style={{ lineHeight: 1.4 }}>{post.title}</h4>}
                  {post.description && <p className="text-muted small mb-4 flex-grow-1" style={{ lineHeight: 1.6 }}>{post.description}</p>}
                  {post.url && (
                    <a href={post.url} className="site-btn-outline text-center mt-auto" style={{ padding: "8px 20px", fontSize: 13 }}>
                      Read Article
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
        <Buttons buttons={content.buttons} />
      </div>
    </SectionWrapper>
  );
}

// ─── Video Section ─────────────────────────────────────────────────────────────

export function VideoSection({ content }: { content: SectionContent }) {
  return (
    <SectionWrapper content={content}>
      <div className="container py-4">
        <div className="text-center mb-5 reveal-on-scroll">
          {content.subheading && <span className="section-label">{content.subheading}</span>}
          {content.heading && <h2 className="display-5 fw-extrabold" style={{ letterSpacing: "-1px" }}>{content.heading}</h2>}
          <div className="accent-line" />
          {content.description && <p className="lead text-muted mt-2 mx-auto" style={{ maxWidth: 700 }}>{content.description}</p>}
        </div>
        <div className="row justify-content-center">
          <div className="col-12 col-lg-10 reveal-on-scroll delay-100">
            <div className="img-zoom-container shadow-2xl" style={{ borderRadius: 20, border: "5px solid rgba(255,255,255,0.9)", overflow: "hidden" }}>
              <VideoPlayer content={content} className="w-100" />
            </div>
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}

// ─── Products ──────────────────────────────────────────────────────────────────

export function ProductsSection({ content }: { content: SectionContent }) {
  const cols = content.columns ?? 3;
  return (
    <SectionWrapper content={content}>
      <div className="container py-4">
        <div className="text-center mb-5 reveal-on-scroll">
          {content.subheading && <span className="section-label">{content.subheading}</span>}
          {content.heading && <h2 className="display-5 fw-extrabold" style={{ letterSpacing: "-1px" }}>{content.heading}</h2>}
          <div className="accent-line" />
          {content.description && <p className="lead text-muted mt-2 mx-auto" style={{ maxWidth: 700 }}>{content.description}</p>}
        </div>
        <div className={`row g-4 row-cols-1 row-cols-md-${Math.min(cols, 2)} row-cols-lg-${cols}`}>
          {(content.items ?? []).map((item, i) => (
            <div key={i} className={`col reveal-on-scroll delay-${(i % 3) * 100}`}>
              <div className="premium-card h-100 d-flex flex-column bg-white">
                {item.imageUrl && (
                  <div className="img-zoom-container" style={{ height: 240, borderRadius: "16px 16px 0 0" }}>
                    <img src={item.imageUrl} alt={item.title ?? ""} className="w-100 h-100" style={{ objectFit: "cover" }} />
                  </div>
                )}
                <div className="card-body p-4 d-flex flex-column flex-grow-1">
                  {item.badge && (
                    <span className="badge bg-success align-self-start mb-3" style={{ fontSize: 11, padding: "5px 12px", borderRadius: 20 }}>
                      {item.badge}
                    </span>
                  )}
                  {item.title && <h4 className="fw-bold mb-2">{item.title}</h4>}
                  {item.subtitle && <p className="fw-semibold mb-3 site-text-primary">{item.subtitle}</p>}
                  {item.description && <p className="text-muted small mb-4 flex-grow-1" style={{ lineHeight: 1.6 }}>{item.description}</p>}
                  {item.url && (
                    <a href={item.url} className="site-btn-primary text-center mt-auto w-100 hover-glow">
                      View Details
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
        <Buttons buttons={content.buttons} />
      </div>
    </SectionWrapper>
  );
}

// ─── Custom HTML ───────────────────────────────────────────────────────────────

export function CustomHtmlSection({ content }: { content: SectionContent }) {
  if (!content.html) return null;
  return (
    <SectionWrapper content={content}>
      <div className="container py-4">
        <div dangerouslySetInnerHTML={{ __html: content.html }} />
      </div>
    </SectionWrapper>
  );
}

// ─── Slider ────────────────────────────────────────────────────────────────────

export function SliderSection({ content }: { content: any }) {
  const [current, setCurrent] = useState(0);
  const slides = content.slides ?? [];

  useEffect(() => {
    if (!content.autoplay || slides.length < 2) return;
    const t = setInterval(() => setCurrent((c) => (c + 1) % slides.length), content.interval ?? 6000);
    return () => clearInterval(t);
  }, [content.autoplay, content.interval, slides.length]);

  if (slides.length === 0) return null;
  const slide = slides[current];

  return (
    <section className="position-relative overflow-hidden" style={{ minHeight: "50vh", display: "flex", alignItems: "center" }}>
      {/* Background Images with premium crossfade effect */}
      {slides.map((s: any, idx: number) => (
        <div key={idx} style={{
          position: "absolute", inset: 0,
          backgroundImage: s.imageUrl ? `url(${s.imageUrl})` : "none",
          backgroundSize: "cover", backgroundPosition: "center",
          backgroundAttachment: "fixed", // Parallax effect
          zIndex: 0,
          opacity: idx === current ? 1 : 0,
          transition: "opacity 1.5s cubic-bezier(0.16, 1, 0.3, 1)",
          backgroundColor: s.bgColor ?? "#0f172a"
        }}>
          <div className="hero-gradient-overlay" />
        </div>
      ))}

      <div className="container d-flex align-items-center justify-content-center text-center position-relative" style={{ minHeight: "50vh", zIndex: 2 }}>
        <div className="mx-auto" style={{ maxWidth: 800 }}>
          <div key={current} style={{ animation: "fadeInUp 0.8s ease both" }}>
            {slide.subheading && (
              <span className="section-label" style={{ color: "var(--sa)" }}>{slide.subheading}</span>
            )}
            {slide.heading && (
              <h1 className="display-3 fw-extrabold text-white mb-3" style={{ letterSpacing: "-1.5px", lineHeight: 1.1 }}>
                {slide.heading}
              </h1>
            )}
            <div className="accent-line" style={{ background: "var(--sa)" }} />
            {slide.description && (
              <p className="lead text-white mb-4 mx-auto" style={{ maxWidth: 650, opacity: 0.9, fontSize: "1.2rem", lineHeight: 1.6 }}>
                {slide.description}
              </p>
            )}
            {slide.buttonLabel && slide.buttonUrl && (
              <div className="mt-4">
                <a href={slide.buttonUrl} className="site-btn-primary hover-glow shadow-lg">
                  {slide.buttonLabel}
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {slides.length > 1 && (
        <>
          {content.showArrows !== false && (
            <>
              <button onClick={() => setCurrent((c) => (c - 1 + slides.length) % slides.length)}
                className="d-none d-md-flex align-items-center justify-content-center"
                style={{ position: "absolute", left: 32, top: "50%", transform: "translateY(-50%)", zIndex: 10, background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "50%", width: 50, height: 50, color: "#fff", fontSize: 24, cursor: "pointer", transition: "all 0.3s", backdropFilter: "blur(4px)" }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "var(--sp)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.1)"; }}>‹</button>
              <button onClick={() => setCurrent((c) => (c + 1) % slides.length)}
                className="d-none d-md-flex align-items-center justify-content-center"
                style={{ position: "absolute", right: 32, top: "50%", transform: "translateY(-50%)", zIndex: 10, background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "50%", width: 50, height: 50, color: "#fff", fontSize: 24, cursor: "pointer", transition: "all 0.3s", backdropFilter: "blur(4px)" }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "var(--sp)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.1)"; }}>›</button>
            </>
          )}
          {content.showDots !== false && (
            <div style={{ position: "absolute", bottom: 30, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 10, zIndex: 10 }}>
              {slides.map((_: any, i: number) => (
                <button key={i} onClick={() => setCurrent(i)}
                  style={{ width: i === current ? 24 : 10, height: 10, borderRadius: 5, border: "none", background: i === current ? "var(--sa)" : "rgba(255,255,255,0.4)", cursor: "pointer", padding: 0, transition: "all 0.3s" }} />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}

// ─── Pricing ───────────────────────────────────────────────────────────────────

export function PricingSection({ content }: { content: any }) {
  const plans = content.pricing ?? [];
  return (
    <section className="py-5" style={{ background: content.bgColor, color: content.textColor }}>
      <div className="container py-4">
        <div className="text-center mb-5 reveal-on-scroll">
          {content.subheading && <span className="section-label">{content.subheading}</span>}
          {content.heading && <h2 className="display-5 fw-extrabold" style={{ letterSpacing: "-1px" }}>{content.heading}</h2>}
          <div className="accent-line" />
          {content.description && <p className="lead text-muted mt-2">{content.description}</p>}
        </div>
        <div className={`row g-4 justify-content-center row-cols-1 row-cols-md-${Math.min(plans.length, 3)}`}>
          {plans.map((plan: any, i: number) => (
            <div key={i} className={`col reveal-on-scroll delay-${i * 100}`}>
              <div className={`premium-card h-100 p-4 p-md-5 text-center position-relative ${plan.highlighted ? "border-primary shadow-lg scale-102" : "bg-white"}`}
                style={{
                  border: plan.highlighted ? "3px solid var(--sp)" : undefined,
                  borderRadius: 20
                }}>
                {plan.badge && (
                  <span className="badge site-bg-primary position-absolute px-3 py-2 text-white" style={{ top: -14, left: "50%", transform: "translateX(-50%)", fontSize: 11, borderRadius: 20, letterSpacing: 1 }}>{plan.badge}</span>
                )}
                <h3 className="fw-bold mb-2 text-dark">{plan.name}</h3>
                {plan.description && <p className="text-muted small mb-4">{plan.description}</p>}
                <div className="mb-4">
                  <span className="display-4 fw-extrabold text-dark">{plan.price}</span>
                  {plan.period && <span className="text-muted fw-semibold"> {plan.period}</span>}
                </div>
                <div className="accent-line my-4" />
                <ul className="list-unstyled text-start mb-5" style={{ paddingLeft: 10 }}>
                  {(plan.features ?? []).map((f: string, j: number) => (
                    <li key={j} className="mb-3 d-flex align-items-start gap-2 text-muted" style={{ fontSize: "0.95rem" }}>
                      <span className="text-success fw-bold">✓</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                {plan.buttonLabel && (
                  <a href={plan.buttonUrl ?? "#"}
                    className={`site-btn-${plan.buttonStyle === "primary" || plan.highlighted ? "primary" : "outline"} w-100 hover-glow shadow-sm mt-auto`}>
                    {plan.buttonLabel}
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Tabs ──────────────────────────────────────────────────────────────────────

export function TabsSection({ content }: { content: any }) {
  const [active, setActive] = useState(0);
  const tabs = content.tabs ?? [];
  return (
    <section className="py-5" style={{ background: content.bgColor, color: content.textColor }}>
      <div className="container py-4">
        <div className="text-center mb-5 reveal-on-scroll">
          {content.subheading && <span className="section-label">{content.subheading}</span>}
          {content.heading && <h2 className="display-5 fw-extrabold" style={{ letterSpacing: "-1px" }}>{content.heading}</h2>}
          <div className="accent-line" />
        </div>
        <div className="d-flex flex-wrap gap-2 justify-content-center mb-5 reveal-on-scroll delay-100">
          {tabs.map((tab: any, i: number) => (
            <button key={i} onClick={() => setActive(i)}
              className={`site-btn-${active === i ? "primary" : "outline"} shadow-sm`}
              style={{ padding: "10px 24px", borderRadius: 30 }}>
              {tab.icon && <span className="me-2">{tab.icon}</span>}{tab.label}
            </button>
          ))}
        </div>
        {tabs[active] && (
          <div className="premium-card p-4 p-md-5 bg-white shadow-lg reveal-on-scroll delay-200" style={{ maxWidth: 850, margin: "0 auto", borderRadius: 20 }}>
            {typeof tabs[active].content === "string" ? (
              <p className="lead text-muted mb-0" style={{ lineHeight: 1.7 }}>{tabs[active].content}</p>
            ) : (
              <div dangerouslySetInnerHTML={{ __html: tabs[active].content }} style={{ lineHeight: 1.7 }} />
            )}
          </div>
        )}
      </div>
    </section>
  );
}

// ─── Accordion ─────────────────────────────────────────────────────────────────

export function AccordionSection({ content }: { content: any }) {
  const [open, setOpen] = useState<number | null>(null);
  const items = content.accordion ?? [];
  return (
    <section className="py-5" style={{ background: content.bgColor, color: content.textColor }}>
      <div className="container py-4" style={{ maxWidth: 850 }}>
        <div className="text-center mb-5 reveal-on-scroll">
          {content.subheading && <span className="section-label">{content.subheading}</span>}
          {content.heading && <h2 className="display-5 fw-extrabold" style={{ letterSpacing: "-1px" }}>{content.heading}</h2>}
          <div className="accent-line" />
        </div>
        <div className="accordion reveal-on-scroll delay-100">
          {items.map((item: any, i: number) => (
            <div key={i} className="custom-accordion-item">
              <button className="w-100 text-start p-4 fw-bold d-flex justify-content-between align-items-center border-0"
                style={{ background: "none", cursor: "pointer", fontSize: "1.1rem" }}
                onClick={() => setOpen(open === i ? null : i)}>
                <span className={open === i ? "site-text-primary" : ""}>{item.title}</span>
                <span style={{ transition: "transform 0.3s", transform: open === i ? "rotate(180deg)" : "none", color: "var(--sa)" }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </span>
              </button>
              {open === i && (
                <div className="px-4 pb-4 text-muted" style={{ lineHeight: 1.7, fontSize: "0.95rem", animation: "fadeIn 0.3s ease" }}>
                  {item.content}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Logo Bar ──────────────────────────────────────────────────────────────────

export function LogoBarSection({ content }: { content: any }) {
  const logos = content.logos ?? [];
  
  // Duplicate list to ensure continuous infinite scrolling
  const scrollLogos = [...logos, ...logos, ...logos];

  return (
    <section className="py-5" style={{ background: content.bgColor ?? "#f8fafc", borderTop: "1px solid rgba(0,0,0,0.03)", borderBottom: "1px solid rgba(0,0,0,0.03)" }}>
      <div className="container">
        {content.heading && (
          <p className="text-center text-muted mb-4 fw-bold text-uppercase reveal-on-scroll" style={{ fontSize: 11, letterSpacing: 2 }}>
            {content.heading}
          </p>
        )}
        <div className="marquee-container reveal-on-scroll delay-100">
          <div className="marquee-content">
            {scrollLogos.map((logo: any, i: number) => (
              <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "center", minWidth: 150, height: 60, padding: "0 20px" }}>
                {logo.imageUrl ? (
                  <img src={logo.imageUrl} alt={logo.name ?? ""} style={{ height: 36, maxWidth: 120, objectFit: "contain", filter: "grayscale(1) contrast(0.8)", opacity: 0.5, transition: "all 0.3s" }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLImageElement).style.filter = "none"; (e.currentTarget as HTMLImageElement).style.opacity = "1"; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLImageElement).style.filter = "grayscale(1) contrast(0.8)"; (e.currentTarget as HTMLImageElement).style.opacity = "0.5"; }} />
                ) : (
                  <span className="fw-bold text-muted" style={{ fontSize: 15, opacity: 0.6 }}>{logo.name}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Features ──────────────────────────────────────────────────────────────────

export function FeaturesSection({ content }: { content: any }) {
  const cols = content.columns ?? 3;
  const isCrudex = typeof window !== "undefined" && window.location.pathname.includes("/crudex-controls");

  if (isCrudex) {
    return (
      <section id="resources" className="py-5" style={{ background: "#ffffff", color: "#111827" }}>
        <div className="container py-4">
          <div className="row g-5 align-items-center">
            {/* Left side text and image */}
            <div className="col-12 col-lg-5 text-start reveal-on-scroll">
              {content.subheading && <span className="section-label" style={{ color: "#f9580e" }}>{content.subheading}</span>}
              {content.heading && <h2 className="display-5 fw-extrabold text-dark" style={{ fontFamily: "var(--sf)", letterSpacing: "-1px" }}>{content.heading}</h2>}
              <div className="accent-line-left mb-4" />
              {content.description && <p className="lead text-muted mb-4" style={{ fontSize: "1.1rem" }}>{content.description}</p>}
              {content.imageUrl && (
                <div className="img-zoom-container shadow-sm mt-4" style={{ borderRadius: 12 }}>
                  <img src={content.imageUrl} alt={content.imageAlt ?? ""} className="img-fluid w-100" style={{ maxHeight: "300px", objectFit: "cover" }} />
                </div>
              )}
            </div>

            {/* Right side 3x2 grid */}
            <div className="col-12 col-lg-7 reveal-on-scroll delay-200">
              <div className="row g-4">
                {(content.items ?? []).map((item: any, i: number) => (
                  <div key={i} className="col-12 col-sm-6">
                    <div className="premium-card p-4 d-flex gap-3 h-100 bg-white" style={{ border: "1px solid #e5e7eb" }}>
                      {item.icon && (
                        <div className="d-flex align-items-center justify-content-center rounded-3"
                          style={{ minWidth: "50px", height: "50px", background: "rgba(249, 88, 14, 0.08)", color: "#f9580e", fontSize: "20px" }}>
                          <i className={`fa-solid ${getIconClassForFeature(item.icon)}`} />
                        </div>
                      )}
                      <div>
                        {item.title && <h5 className="fw-bold mb-2 text-dark" style={{ fontSize: "16px" }}>{item.title}</h5>}
                        {item.description && <p className="text-muted small mb-0" style={{ lineHeight: 1.5 }}>{item.description}</p>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-5" style={{ background: content.bgColor, color: content.textColor }}>
      <div className="container py-4">
        <div className="text-center mb-5 reveal-on-scroll">
          {content.subheading && <span className="section-label">{content.subheading}</span>}
          {content.heading && <h2 className="display-5 fw-extrabold" style={{ letterSpacing: "-1px" }}>{content.heading}</h2>}
          <div className="accent-line" />
          {content.description && <p className="lead text-muted mt-2 mx-auto" style={{ maxWidth: 700 }}>{content.description}</p>}
        </div>
        <div className={`row g-4 row-cols-1 row-cols-md-${Math.min(cols, 2)} row-cols-lg-${cols}`}>
          {(content.items ?? []).map((item: any, i: number) => (
            <div key={i} className={`col reveal-on-scroll delay-${(i % 3) * 100}`}>
              <div className={isCrudex ? "glass-card-dark p-4 d-flex gap-3 h-100" : "premium-card h-100 p-4 d-flex gap-3 bg-white"}>
                {item.icon && (
                  <div className="fs-1 d-flex align-items-center justify-content-center rounded-3 bg-light"
                    style={isCrudex ? { minWidth: 60, height: 60, color: "#f9580e", background: "rgba(255,255,255,0.05)" } : { minWidth: 60, height: 60, color: "var(--sp)" }}>
                    {isCrudex ? <i className={`fa-solid ${getIconClassForFeature(item.icon)}`} /> : item.icon}
                  </div>
                )}
                <div>
                  {item.title && <h4 className={`fw-bold mb-2 ${isCrudex ? "text-white" : "text-dark"}`}>{item.title}</h4>}
                  {item.description && <p className={isCrudex ? "text-white-50 small mb-0" : "text-muted small mb-0"} style={{ lineHeight: 1.6 }}>{item.description}</p>}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Cards ─────────────────────────────────────────────────────────────────────

export function CardsSection({ content }: { content: any }) {
  const cols = content.columns ?? 3;
  const isCrudex = typeof window !== "undefined" && window.location.pathname.includes("/crudex-controls");

  if (isCrudex) {
    const logos = content.logos ?? [];
    const scrollLogos = [...logos, ...logos, ...logos];

    return (
      <section id="products" className="py-5 bg-white" style={{ color: "#111827" }}>
        <div className="container py-4">
          <div className="text-center mb-5 reveal-on-scroll">
            {content.subheading && <span className="section-label" style={{ color: "#f9580e" }}>{content.subheading}</span>}
            {content.heading && <h2 className="display-5 fw-extrabold text-dark" style={{ fontFamily: "var(--sf)", letterSpacing: "-1px" }}>{content.heading}</h2>}
            <div className="accent-line" style={{ background: "#f9580e" }} />
          </div>
          
          {/* Case Studies 2x2 grid */}
          <div className="row g-4 mb-5">
            {(content.items ?? []).map((item: any, i: number) => (
              <div key={i} className="col-12 col-md-6 reveal-on-scroll delay-100">
                <div className="crudex-case-study-card">
                  {item.imageUrl && (
                    <img src={item.imageUrl} alt={item.title ?? ""} className="crudex-case-study-img" />
                  )}
                  <div className="crudex-case-study-body">
                    {item.badge && (
                      <span className="crudex-case-study-badge">{item.badge}</span>
                    )}
                    {item.title && <h4 className="crudex-case-study-title">{item.title}</h4>}
                    {item.description && <p className="crudex-case-study-text">{item.description}</p>}
                    {item.url && (
                      <a href={item.url} className="mt-auto fw-bold text-decoration-none d-inline-flex align-items-center gap-2"
                        style={{ color: "#f9580e", fontSize: "13px", transition: "gap 0.2s" }}
                        onMouseEnter={(e) => { e.currentTarget.style.gap = "8px"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.gap = "4px"; }}>
                        READ CASE STUDY <span style={{ fontSize: "14px", fontWeight: "bold" }}>→</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Client Logo Marquee Bar */}
          {logos.length > 0 && (
            <div className="pt-4 border-top" style={{ borderColor: "#e5e7eb" }}>
              <p className="text-center text-muted mb-4 fw-bold text-uppercase" style={{ fontSize: 11, letterSpacing: 2 }}>
                TRUSTED INTEGRATION STANDARDS
              </p>
              <div className="marquee-container reveal-on-scroll">
                <div className="marquee-content">
                  {scrollLogos.map((logo: any, i: number) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", justifyItems: "center", justifyContent: "center", minWidth: 150, height: 60, padding: "0 20px" }}>
                      {logo.imageUrl ? (
                        <img src={logo.imageUrl} alt={logo.name ?? ""} style={{ height: 32, maxWidth: 120, objectFit: "contain", filter: "grayscale(1) contrast(0.8)", opacity: 0.5, transition: "all 0.3s" }}
                          onMouseEnter={(e) => { (e.currentTarget as HTMLImageElement).style.filter = "none"; (e.currentTarget as HTMLImageElement).style.opacity = "1"; }}
                          onMouseLeave={(e) => { (e.currentTarget as HTMLImageElement).style.filter = "grayscale(1) contrast(0.8)"; (e.currentTarget as HTMLImageElement).style.opacity = "0.5"; }} />
                      ) : (
                        <span className="fw-bold text-muted" style={{ fontSize: 15, opacity: 0.6 }}>{logo.name}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="py-5" style={{ background: content.bgColor, color: content.textColor }}>
      <div className="container py-4">
        <div className="text-center mb-5 reveal-on-scroll">
          {content.subheading && <span className="section-label">{content.subheading}</span>}
          {content.heading && <h2 className="display-5 fw-extrabold" style={{ letterSpacing: "-1px" }}>{content.heading}</h2>}
          <div className="accent-line" />
        </div>
        <div className={`row g-4 row-cols-1 row-cols-md-${Math.min(cols, 2)} row-cols-lg-${cols}`}>
          {(content.items ?? []).map((item: any, i: number) => (
            <div key={i} className={`col reveal-on-scroll delay-${(i % 3) * 100}`}>
              <div className="premium-card h-100 d-flex flex-column bg-white">
                {item.imageUrl && (
                  <div className="img-zoom-container" style={{ height: 200, borderRadius: "16px 16px 0 0" }}>
                    <img src={item.imageUrl} alt={item.title ?? ""} className="w-100 h-100" style={{ objectFit: "cover" }} />
                  </div>
                )}
                <div className="card-body p-4 d-flex flex-column flex-grow-1">
                  {item.badge && (
                    <span className="badge site-bg-primary align-self-start mb-3" style={{ fontSize: 11, padding: "5px 12px", borderRadius: 20 }}>
                      {item.badge}
                    </span>
                  )}
                  {item.title && <h4 className="fw-bold mb-2">{item.title}</h4>}
                  {item.description && <p className="text-muted small mb-4 flex-grow-1" style={{ lineHeight: 1.6 }}>{item.description}</p>}
                  {item.url && (
                    <a href={item.url} className="site-btn-outline text-center mt-auto w-100">
                      Learn More
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Icon Grid ─────────────────────────────────────────────────────────────────

export function IconGridSection({ content }: { content: any }) {
  const cols = content.columns ?? 4;
  const isCrudex = typeof window !== "undefined" && window.location.pathname.includes("/crudex-controls");

  return (
    <section className="py-5" style={{ background: content.bgColor, color: content.textColor }}>
      <div className="container py-4">
        <div className="text-center mb-5 reveal-on-scroll">
          {content.subheading && <span className="section-label">{content.subheading}</span>}
          {content.heading && <h2 className="display-5 fw-extrabold text-dark" style={{ letterSpacing: "-1px", fontFamily: "var(--sf)" }}>{content.heading}</h2>}
          <div className="accent-line" />
        </div>
        <div className={`row g-4 row-cols-2 row-cols-md-${Math.min(cols, 3)} row-cols-lg-${cols} text-center justify-content-center`}>
          {(content.items ?? []).map((item: any, i: number) => {
            if (isCrudex) {
              const iconInfo = getIndustryIcon(item.title ?? "");
              
              return (
                <div key={i} className={`col crudex-industry-col reveal-on-scroll delay-${(i % 5) * 100}`}
                  style={{ borderRight: i < (content.items.length - 1) ? undefined : "none" }}>
                  <div className="d-flex flex-column align-items-center justify-content-center py-3">
                    <div className="mb-3 d-flex align-items-center justify-content-center rounded-circle"
                      style={{ width: "70px", height: "70px", background: "#f9fafb" }}>
                      <span className={`fa-solid ${iconInfo.icon}`} style={{ color: iconInfo.color, fontSize: "28px" }} />
                    </div>
                    <h6 style={{ fontSize: "14px", fontWeight: "700", color: "#1f2937", textTransform: "uppercase", letterSpacing: "0.5px" }}>{item.title}</h6>
                  </div>
                </div>
              );
            }

            return (
              <div key={i} className={`col reveal-on-scroll delay-${(i % 4) * 100}`}>
                <div className="premium-card p-4 h-100 bg-white">
                  {item.icon && <div style={{ fontSize: 44, color: "var(--sp)" }} className="mb-3">{item.icon}</div>}
                  {item.imageUrl && <img src={item.imageUrl} alt={item.title ?? ""} style={{ width: 54, height: 54, objectFit: "contain" }} className="mb-3" />}
                  {item.title && <h5 className="fw-bold text-dark mb-2">{item.title}</h5>}
                  {item.description && <p className="text-muted small mb-0" style={{ lineHeight: 1.5 }}>{item.description}</p>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ─── Announcement Bar ──────────────────────────────────────────────────────────

export function AnnouncementBarSection({ content }: { content: any }) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;
  return (
    <div style={{ background: content.bgColor ?? "#f59e0b", color: content.textColor ?? "#000", padding: "12px 24px", textAlign: "center", fontSize: 13, fontWeight: 600, letterSpacing: 0.5, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, position: "relative", zIndex: 100 }}>
      <span>{content.text}</span>
      {content.linkLabel && content.linkUrl && (
        <a href={content.linkUrl} className="fw-bold hover-glow" style={{ color: "inherit", textDecoration: "underline" }}>{content.linkLabel}</a>
      )}
      {content.dismissible && (
        <button onClick={() => setDismissed(true)}
          style={{ background: "none", border: "none", cursor: "pointer", marginLeft: 16, color: "inherit", fontSize: 16, fontWeight: "bold", padding: 0 }} aria-label="Dismiss">✕</button>
      )}
    </div>
  );
}

// ─── Columns ───────────────────────────────────────────────────────────────────

export function ColumnsSection({ content }: { content: any }) {
  const defs = content.columnDefs ?? [];
  return (
    <section className="py-5" style={{ background: content.bgColor, color: content.textColor }}>
      <div className="container py-4">
        <div className="row g-4" style={{ gap: content.gap ?? undefined }}>
          {defs.map((col: any, i: number) => (
            <div key={i} className={`col-12 col-md-${col.width ?? Math.floor(12 / Math.max(defs.length, 1))} reveal-on-scroll delay-${i * 100}`}
              style={{ textAlign: col.alignment ?? "left" }}>
              {col.heading && <h3 className="fw-bold mb-3" style={{ letterSpacing: "-0.5px" }}>{col.heading}</h3>}
              {col.description && <p className="text-muted leading-relaxed mb-3">{col.description}</p>}
              {col.html && <div dangerouslySetInnerHTML={{ __html: col.html }} />}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Spacer ────────────────────────────────────────────────────────────────────

export function SpacerSection({ content }: { content: any }) {
  return <div style={{ height: content.height ?? "60px", background: content.bgColor ?? "transparent" }} />;
}
