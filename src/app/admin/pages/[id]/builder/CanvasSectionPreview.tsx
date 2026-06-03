"use client";

import { BuilderSection } from "@/types/builder";

export default function CanvasSectionPreview({ section }: { section: BuilderSection }) {
  const c: any = section.content ?? section.settings ?? {};

  const wrapStyle: React.CSSProperties = {
    background: c.bgColor || undefined,
    color: c.textColor || undefined,
    padding: `${c.paddingTop ? "40px" : "32px"} 0 ${c.paddingBottom ? "40px" : "32px"}`,
    position: "relative",
    overflow: "hidden",
    minHeight: 80,
  };

  if (c.backgroundImage) {
    wrapStyle.backgroundImage = `url(${c.backgroundImage})`;
    wrapStyle.backgroundSize = "cover";
    wrapStyle.backgroundPosition = "center";
  }

  switch (section.type) {
    case "hero":
      return (
        <div style={{ ...wrapStyle, minHeight: 320, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
          {c.backgroundImage && c.backgroundOverlay && (
            <div style={{ position: "absolute", inset: 0, background: c.backgroundOverlay }} />
          )}
          <div style={{ position: "relative", zIndex: 1, maxWidth: 700, padding: "0 24px" }}>
            {c.subheading && <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", opacity: 0.7, marginBottom: 8 }}>{c.subheading}</p>}
            {c.heading && <h1 style={{ fontSize: 36, fontWeight: 800, marginBottom: 12, lineHeight: 1.2 }}>{c.heading}</h1>}
            {c.description && <p style={{ fontSize: 16, opacity: 0.8, marginBottom: 20 }}>{c.description}</p>}
            {c.buttons && c.buttons.length > 0 && (
              <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
                {c.buttons.map((btn: any, i: number) => (
                  <span key={i} style={{
                    padding: "8px 20px", borderRadius: 6, fontSize: 13, fontWeight: 600,
                    background: btn.style === "outline" ? "transparent" : "#3b82f6",
                    color: btn.style === "outline" ? "#3b82f6" : "#fff",
                    border: btn.style === "outline" ? "2px solid #3b82f6" : "none",
                  }}>{btn.label}</span>
                ))}
              </div>
            )}
            {c.imageUrl && <img src={c.imageUrl} alt="" style={{ maxWidth: "100%", marginTop: 24, borderRadius: 8 }} />}
          </div>
        </div>
      );

    case "about":
      return (
        <div style={{ ...wrapStyle, padding: "40px 24px" }}>
          <div style={{ display: "flex", gap: 32, alignItems: "center", flexWrap: "wrap" }}>
            {c.imageUrl && <img src={c.imageUrl} alt="" style={{ width: 200, borderRadius: 8, objectFit: "cover" }} />}
            <div style={{ flex: 1, minWidth: 200 }}>
              {c.subheading && <p style={{ fontSize: 11, fontWeight: 700, color: "#3b82f6", textTransform: "uppercase", letterSpacing: 2, marginBottom: 6 }}>{c.subheading}</p>}
              {c.heading && <h2 style={{ fontSize: 26, fontWeight: 700, marginBottom: 10 }}>{c.heading}</h2>}
              {c.description && <p style={{ fontSize: 14, opacity: 0.7, lineHeight: 1.6 }}>{c.description}</p>}
            </div>
          </div>
        </div>
      );

    case "services":
    case "features":
    case "cards":
      return (
        <div style={{ ...wrapStyle, padding: "40px 24px" }}>
          <div style={{ textAlign: "center", marginBottom: 24 }}>
            {c.subheading && <p style={{ fontSize: 11, fontWeight: 700, color: "#3b82f6", textTransform: "uppercase", letterSpacing: 2, marginBottom: 6 }}>{c.subheading}</p>}
            {c.heading && <h2 style={{ fontSize: 24, fontWeight: 700 }}>{c.heading}</h2>}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(c.columns ?? 3, 4)}, 1fr)`, gap: 16 }}>
            {(c.items ?? []).slice(0, 6).map((item: any, i: number) => (
              <div key={i} style={{ background: "#f8fafc", borderRadius: 8, padding: 16, textAlign: "center" }}>
                {item.icon && <div style={{ fontSize: 24, marginBottom: 8 }}>{item.icon}</div>}
                {item.imageUrl && <img src={item.imageUrl} alt="" style={{ width: 48, height: 48, borderRadius: 6, objectFit: "cover", marginBottom: 8 }} />}
                <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 4 }}>{item.title}</div>
                <div style={{ fontSize: 11, opacity: 0.6, lineHeight: 1.4 }}>{item.description}</div>
              </div>
            ))}
          </div>
        </div>
      );

    case "team":
      return (
        <div style={{ ...wrapStyle, padding: "40px 24px" }}>
          <div style={{ textAlign: "center", marginBottom: 24 }}>
            {c.heading && <h2 style={{ fontSize: 24, fontWeight: 700 }}>{c.heading}</h2>}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(c.columns ?? 4, 4)}, 1fr)`, gap: 16 }}>
            {(c.team ?? []).slice(0, 4).map((m: any, i: number) => (
              <div key={i} style={{ textAlign: "center" }}>
                {m.imageUrl
                  ? <img src={m.imageUrl} alt={m.name} style={{ width: 72, height: 72, borderRadius: "50%", objectFit: "cover", marginBottom: 8 }} />
                  : <div style={{ width: 72, height: 72, borderRadius: "50%", background: "#3b82f6", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, fontWeight: 700, margin: "0 auto 8px" }}>{m.name[0]}</div>}
                <div style={{ fontWeight: 600, fontSize: 13 }}>{m.name}</div>
                <div style={{ fontSize: 11, color: "#3b82f6" }}>{m.role}</div>
              </div>
            ))}
          </div>
        </div>
      );

    case "testimonials":
      return (
        <div style={{ ...wrapStyle, padding: "40px 24px" }}>
          <div style={{ textAlign: "center", marginBottom: 24 }}>
            {c.heading && <h2 style={{ fontSize: 24, fontWeight: 700 }}>{c.heading}</h2>}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
            {(c.testimonials ?? []).slice(0, 3).map((t: any, i: number) => (
              <div key={i} style={{ background: "#f8fafc", borderRadius: 8, padding: 16 }}>
                {t.rating && <div style={{ color: "#f59e0b", fontSize: 12, marginBottom: 8 }}>{"★".repeat(t.rating)}</div>}
                <p style={{ fontSize: 12, fontStyle: "italic", opacity: 0.7, marginBottom: 12 }}>"{t.quote}"</p>
                <div style={{ fontWeight: 600, fontSize: 12 }}>{t.name}</div>
                <div style={{ fontSize: 11, opacity: 0.5 }}>{t.role}{t.company ? `, ${t.company}` : ""}</div>
              </div>
            ))}
          </div>
        </div>
      );

    case "faq":
      return (
        <div style={{ ...wrapStyle, padding: "40px 24px" }}>
          <div style={{ textAlign: "center", marginBottom: 24 }}>
            {c.heading && <h2 style={{ fontSize: 24, fontWeight: 700 }}>{c.heading}</h2>}
          </div>
          <div style={{ maxWidth: 600, margin: "0 auto" }}>
            {(c.faqs ?? []).slice(0, 4).map((faq: any, i: number) => (
              <div key={i} style={{ borderBottom: "1px solid #e2e8f0", padding: "12px 0" }}>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{faq.question}</div>
                <div style={{ fontSize: 12, opacity: 0.6, marginTop: 4 }}>{faq.answer}</div>
              </div>
            ))}
          </div>
        </div>
      );

    case "stats":
      return (
        <div style={{ ...wrapStyle, padding: "40px 24px" }}>
          {c.heading && <h2 style={{ fontSize: 24, fontWeight: 700, textAlign: "center", marginBottom: 24 }}>{c.heading}</h2>}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, textAlign: "center" }}>
            {(c.stats ?? []).slice(0, 4).map((s: any, i: number) => (
              <div key={i}>
                <div style={{ fontSize: 32, fontWeight: 800, color: "#3b82f6" }}>{s.prefix}{s.value}{s.suffix}</div>
                <div style={{ fontSize: 12, opacity: 0.6 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      );

    case "cta":
      return (
        <div style={{ ...wrapStyle, textAlign: "center", padding: "48px 24px" }}>
          {c.subheading && <p style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 2, opacity: 0.7, marginBottom: 8 }}>{c.subheading}</p>}
          {c.heading && <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 12 }}>{c.heading}</h2>}
          {c.description && <p style={{ fontSize: 14, opacity: 0.8, marginBottom: 20 }}>{c.description}</p>}
          {c.buttons && c.buttons.length > 0 && (
            <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
              {c.buttons.map((btn: any, i: number) => (
                <span key={i} style={{ padding: "8px 20px", borderRadius: 6, fontSize: 13, fontWeight: 600, background: "#fff", color: "#3b82f6" }}>{btn.label}</span>
              ))}
            </div>
          )}
        </div>
      );

    case "pricing":
      return (
        <div style={{ ...wrapStyle, padding: "40px 24px" }}>
          {c.heading && <h2 style={{ fontSize: 24, fontWeight: 700, textAlign: "center", marginBottom: 24 }}>{c.heading}</h2>}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
            {(c.pricing ?? []).slice(0, 3).map((plan: any, i: number) => (
              <div key={i} style={{ background: plan.highlighted ? "#3b82f6" : "#f8fafc", borderRadius: 8, padding: 20, textAlign: "center", color: plan.highlighted ? "#fff" : "inherit" }}>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8 }}>{plan.name}</div>
                <div style={{ fontSize: 28, fontWeight: 800, marginBottom: 4 }}>{plan.price}</div>
                <div style={{ fontSize: 11, opacity: 0.6, marginBottom: 12 }}>{plan.period}</div>
                {plan.features.slice(0, 3).map((f: any, j: number) => (
                  <div key={j} style={{ fontSize: 11, marginBottom: 4, opacity: 0.8 }}>✓ {f}</div>
                ))}
              </div>
            ))}
          </div>
        </div>
      );

    case "gallery":
      return (
        <div style={{ ...wrapStyle, padding: "40px 24px" }}>
          {c.heading && <h2 style={{ fontSize: 24, fontWeight: 700, textAlign: "center", marginBottom: 24 }}>{c.heading}</h2>}
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(c.columns ?? 3, 4)}, 1fr)`, gap: 8 }}>
            {(c.gallery ?? []).slice(0, 6).map((img: any, i: number) => (
              <img key={i} src={img.url} alt={img.alt ?? ""} style={{ width: "100%", height: 120, objectFit: "cover", borderRadius: 6 }} />
            ))}
            {(c.gallery ?? []).length === 0 && [1, 2, 3].map((i) => (
              <div key={i} style={{ height: 120, background: "#e2e8f0", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", color: "#94a3b8", fontSize: 12 }}>Image {i}</div>
            ))}
          </div>
        </div>
      );

    case "video":
      return (
        <div style={{ ...wrapStyle, padding: "40px 24px", textAlign: "center" }}>
          {c.heading && <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 16 }}>{c.heading}</h2>}
          <div style={{ background: "#0f172a", borderRadius: 8, height: 200, display: "flex", alignItems: "center", justifyContent: "center", maxWidth: 600, margin: "0 auto" }}>
            <span style={{ fontSize: 48 }}>▶️</span>
          </div>
        </div>
      );

    case "timeline":
      return (
        <div style={{ ...wrapStyle, padding: "40px 24px" }}>
          {c.heading && <h2 style={{ fontSize: 24, fontWeight: 700, textAlign: "center", marginBottom: 24 }}>{c.heading}</h2>}
          <div style={{ maxWidth: 500, margin: "0 auto" }}>
            {(c.timeline ?? []).slice(0, 4).map((item: any, i: number) => (
              <div key={i} style={{ display: "flex", gap: 16, marginBottom: 16 }}>
                <div style={{ width: 40, height: 40, borderRadius: "50%", background: "#3b82f6", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, flexShrink: 0 }}>{item.year ?? i + 1}</div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{item.title}</div>
                  <div style={{ fontSize: 11, opacity: 0.6 }}>{item.description}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    case "accordion":
      return (
        <div style={{ ...wrapStyle, padding: "40px 24px" }}>
          {c.heading && <h2 style={{ fontSize: 24, fontWeight: 700, textAlign: "center", marginBottom: 24 }}>{c.heading}</h2>}
          <div style={{ maxWidth: 600, margin: "0 auto" }}>
            {(c.accordion ?? []).slice(0, 4).map((item: any, i: number) => (
              <div key={i} style={{ border: "1px solid #e2e8f0", borderRadius: 6, marginBottom: 8, padding: "10px 14px" }}>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{item.title}</div>
              </div>
            ))}
          </div>
        </div>
      );

    case "tabs":
      return (
        <div style={{ ...wrapStyle, padding: "40px 24px" }}>
          {c.heading && <h2 style={{ fontSize: 24, fontWeight: 700, textAlign: "center", marginBottom: 24 }}>{c.heading}</h2>}
          <div style={{ display: "flex", gap: 4, marginBottom: 16, borderBottom: "2px solid #e2e8f0" }}>
            {(c.tabs ?? []).map((tab: any, i: number) => (
              <div key={i} style={{ padding: "8px 16px", fontSize: 13, fontWeight: 600, borderBottom: i === 0 ? "2px solid #3b82f6" : "none", color: i === 0 ? "#3b82f6" : "#64748b", cursor: "pointer" }}>{tab.label}</div>
            ))}
          </div>
          <div style={{ fontSize: 13, opacity: 0.7 }}>{c.tabs?.[0]?.content}</div>
        </div>
      );

    case "slider":
      return (
        <div style={{ ...wrapStyle, padding: 0, minHeight: 280, position: "relative" }}>
          {c.slides?.[0]?.imageUrl
            ? <img src={c.slides[0].imageUrl} alt="" style={{ width: "100%", height: 280, objectFit: "cover" }} />
            : <div style={{ height: 280, background: "linear-gradient(135deg, #1e293b, #334155)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ textAlign: "center", color: "#fff" }}>
                {c.slides?.[0]?.heading && <h2 style={{ fontSize: 28, fontWeight: 700 }}>{c.slides[0].heading}</h2>}
                {c.slides?.[0]?.description && <p style={{ opacity: 0.7 }}>{c.slides[0].description}</p>}
              </div>
            </div>}
          <div style={{ position: "absolute", bottom: 12, left: "50%", transform: "translateX(-50%)", display: "flex", gap: 6 }}>
            {(c.slides ?? []).map((_: any, i: number) => (
              <div key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: i === 0 ? "#fff" : "rgba(255,255,255,0.4)" }} />
            ))}
          </div>
        </div>
      );

    case "contact-form":
      return (
        <div style={{ ...wrapStyle, padding: "40px 24px" }}>
          <div style={{ textAlign: "center", marginBottom: 24 }}>
            {c.heading && <h2 style={{ fontSize: 24, fontWeight: 700 }}>{c.heading}</h2>}
            {c.description && <p style={{ fontSize: 13, opacity: 0.6 }}>{c.description}</p>}
          </div>
          <div style={{ maxWidth: 480, margin: "0 auto" }}>
            {["Name", "Email", "Message"].map((f) => (
              <div key={f} style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 11, fontWeight: 600, marginBottom: 4, opacity: 0.7 }}>{f}</div>
                <div style={{ height: f === "Message" ? 80 : 36, background: "#f1f5f9", borderRadius: 6, border: "1px solid #e2e8f0" }} />
              </div>
            ))}
            <div style={{ background: "#3b82f6", color: "#fff", padding: "10px 20px", borderRadius: 6, textAlign: "center", fontSize: 13, fontWeight: 600 }}>Send Message</div>
          </div>
        </div>
      );

    case "spacer":
      return (
        <div style={{ height: c.height ?? "60px", background: "repeating-linear-gradient(45deg, #f8fafc, #f8fafc 10px, #f1f5f9 10px, #f1f5f9 20px)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontSize: 11, color: "#94a3b8", background: "#fff", padding: "2px 8px", borderRadius: 4 }}>Spacer: {c.height ?? "60px"}</span>
        </div>
      );

    case "columns":
      return (
        <div style={{ ...wrapStyle, padding: "24px" }}>
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${c.columns ?? 2}, 1fr)`, gap: 16 }}>
            {(c.columnDefs ?? []).map((col: any, i: number) => (
              <div key={i} style={{ background: "#f8fafc", borderRadius: 6, padding: 16, border: "1px dashed #e2e8f0" }}>
                {col.content.heading && <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 4 }}>{col.content.heading}</div>}
                {col.content.description && <div style={{ fontSize: 11, opacity: 0.6 }}>{col.content.description}</div>}
              </div>
            ))}
          </div>
        </div>
      );

    case "custom-html":
      return (
        <div style={{ ...wrapStyle, padding: "24px" }}>
          <div style={{ background: "#f8fafc", border: "1px dashed #e2e8f0", borderRadius: 6, padding: 16 }}>
            <div style={{ fontSize: 11, color: "#64748b", marginBottom: 8 }}>💻 Custom HTML Block</div>
            <div style={{ fontSize: 11, fontFamily: "monospace", color: "#475569", overflow: "hidden", maxHeight: 80 }}>{c.html}</div>
          </div>
        </div>
      );

    default:
      return (
        <div style={{ padding: "32px 24px", textAlign: "center", background: "#f8fafc" }}>
          <div style={{ fontSize: 24, marginBottom: 8 }}>📦</div>
          <div style={{ fontSize: 13, color: "#64748b" }}>{section.type} section</div>
        </div>
      );
  }
}
