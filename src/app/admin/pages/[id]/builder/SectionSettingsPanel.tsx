"use client";
import { useState } from "react";
import { BuilderSection } from "@/types/builder";

const inp: React.CSSProperties = {
  width: "100%", padding: "6px 10px", border: "1px solid #334155",
  borderRadius: 6, background: "#0f172a", color: "#e2e8f0",
  fontSize: 12, outline: "none",
};
const label: React.CSSProperties = {
  display: "block", fontSize: 11, color: "#94a3b8",
  marginBottom: 4, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5,
};
const group: React.CSSProperties = { marginBottom: 16 };

function Field({ label: l, children }: { label: string; children: React.ReactNode }) {
  return <div style={group}><label style={label}>{l}</label>{children}</div>;
}

function Inp({ value, onChange, placeholder, type = "text" }: any) {
  return <input style={inp} type={type} value={value ?? ""} onChange={e => onChange(e.target.value)} placeholder={placeholder} />;
}

function Textarea({ value, onChange, rows = 3, placeholder }: any) {
  return <textarea style={{ ...inp, resize: "vertical" }} rows={rows} value={value ?? ""} onChange={e => onChange(e.target.value)} placeholder={placeholder} />;
}

function Sel({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) {
  return (
    <select style={inp} value={value ?? ""} onChange={e => onChange(e.target.value)}>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

function MediaSelectInp({ value, onChange, media, type = "image", placeholder }: {
  value: string;
  onChange: (v: string) => void;
  media: any[];
  type?: "image" | "video" | "all";
  placeholder?: string;
}) {
  const filteredMedia = (media || []).filter(m => {
    const isImg = m.type?.startsWith("image") || m.mimeType?.startsWith("image") || m.url?.match(/\.(jpeg|jpg|gif|png|webp|svg)/i);
    const isVid = m.type?.startsWith("video") || m.mimeType?.startsWith("video") || m.url?.match(/\.(mp4|webm|ogg|mov)/i);
    if (type === "image") return isImg;
    if (type === "video") return isVid;
    return true;
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {filteredMedia.length > 0 && (
        <select 
          style={{ ...inp, color: "#60a5fa", borderColor: "#334155" }} 
          value={value && filteredMedia.some(m => m.url === value) ? value : ""} 
          onChange={e => {
            if (e.target.value) onChange(e.target.value);
          }}
        >
          <option value="" style={{ color: "#94a3b8" }}>-- Pick from media uploads --</option>
          {filteredMedia.map(m => (
            <option key={m.id} value={m.url} style={{ color: "#e2e8f0" }}>{m.name}</option>
          ))}
        </select>
      )}
      <input 
        style={inp} 
        type="text" 
        value={value ?? ""} 
        onChange={e => onChange(e.target.value)} 
        placeholder={placeholder ?? "Or enter custom URL..."} 
      />
    </div>
  );
}

function ItemList({ items, onChange, fields, media }: {
  items: any[]; onChange: (items: any[]) => void;
  fields: { key: string; label: string; type?: string }[];
  media: any[];
}) {
  const update = (i: number, key: string, val: string) => {
    const next = [...items];
    next[i] = { ...next[i], [key]: val };
    onChange(next);
  };
  const add = () => onChange([...items, { id: Date.now().toString() }]);
  const remove = (i: number) => onChange(items.filter((_, j) => j !== i));

  return (
    <div>
      {items.map((item, i) => (
        <div key={i} style={{ background: "#1e293b", borderRadius: 6, padding: 10, marginBottom: 8 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
            <span style={{ fontSize: 11, color: "#64748b" }}>Item {i + 1}</span>
            <button onClick={() => remove(i)} style={{ background: "none", border: "none", color: "#ef4444", cursor: "pointer", fontSize: 16 }}>×</button>
          </div>
          {fields.map(f => (
            <div key={f.key} style={{ marginBottom: 6 }}>
              <label style={{ ...label, marginBottom: 2 }}>{f.label}</label>
              {f.type === "textarea" ? (
                <Textarea value={item[f.key]} onChange={(v: string) => update(i, f.key, v)} />
              ) : f.type === "image" ? (
                <MediaSelectInp value={item[f.key]} onChange={(v: string) => update(i, f.key, v)} media={media} type="image" />
              ) : f.type === "video" ? (
                <MediaSelectInp value={item[f.key]} onChange={(v: string) => update(i, f.key, v)} media={media} type="video" />
              ) : (
                <Inp value={item[f.key]} onChange={(v: string) => update(i, f.key, v)} />
              )}
            </div>
          ))}
        </div>
      ))}
      <button onClick={add} style={{ width: "100%", padding: "6px", background: "#1e293b", color: "#60a5fa", border: "1px dashed #334155", borderRadius: 6, cursor: "pointer", fontSize: 12 }}>
        + Add Item
      </button>
    </div>
  );
}

function StyleTab({ content, onChange, media }: { content: any; onChange: (c: any) => void; media: any[] }) {
  const set = (k: string, v: string) => onChange({ ...content, [k]: v });
  return (
    <div>
      <Field label="Background Color"><input type="color" style={{ ...inp, padding: 2, height: 36 }} value={content.bgColor || "#ffffff"} onChange={e => set("bgColor", e.target.value)} /></Field>
      <Field label="Text Color"><input type="color" style={{ ...inp, padding: 2, height: 36 }} value={content.textColor || "#1e293b"} onChange={e => set("textColor", e.target.value)} /></Field>
      <Field label="Background Image"><MediaSelectInp value={content.backgroundImage} onChange={(v: string) => set("backgroundImage", v)} media={media} type="image" placeholder="https://..." /></Field>
      <Field label="Overlay Color"><input type="color" style={{ ...inp, padding: 2, height: 36 }} value={content.backgroundOverlay || "#000000"} onChange={e => set("backgroundOverlay", e.target.value)} /></Field>
      <Field label="Padding Top (px)"><Inp type="number" value={content.paddingTop} onChange={(v: string) => set("paddingTop", v)} placeholder="80" /></Field>
      <Field label="Padding Bottom (px)"><Inp type="number" value={content.paddingBottom} onChange={(v: string) => set("paddingBottom", v)} placeholder="80" /></Field>
      <Field label="Columns"><Sel value={String(content.columns || 3)} onChange={v => set("columns", v)} options={[{ value: "1", label: "1 Column" }, { value: "2", label: "2 Columns" }, { value: "3", label: "3 Columns" }, { value: "4", label: "4 Columns" }]} /></Field>
    </div>
  );
}

function ButtonsEditor({ buttons, onChange }: { buttons: any[]; onChange: (b: any[]) => void }) {
  const update = (i: number, key: string, val: string) => {
    const next = [...(buttons || [])];
    next[i] = { ...next[i], [key]: val };
    onChange(next);
  };
  const add = () => onChange([...(buttons || []), { label: "Button", url: "#", style: "primary" }]);
  const remove = (i: number) => onChange((buttons || []).filter((_, j) => j !== i));

  return (
    <div>
      {(buttons || []).map((btn, i) => (
        <div key={i} style={{ background: "#1e293b", borderRadius: 6, padding: 10, marginBottom: 8 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
            <span style={{ fontSize: 11, color: "#64748b" }}>Button {i + 1}</span>
            <button onClick={() => remove(i)} style={{ background: "none", border: "none", color: "#ef4444", cursor: "pointer", fontSize: 16 }}>×</button>
          </div>
          <div style={{ marginBottom: 6 }}><label style={label}>Label</label><Inp value={btn.label} onChange={(v: string) => update(i, "label", v)} /></div>
          <div style={{ marginBottom: 6 }}><label style={label}>URL</label><Inp value={btn.url} onChange={(v: string) => update(i, "url", v)} /></div>
          <div><label style={label}>Style</label>
            <Sel value={btn.style || "primary"} onChange={v => update(i, "style", v)} options={[
              { value: "primary", label: "Primary" }, { value: "outline", label: "Outline" },
              { value: "secondary", label: "Secondary" }, { value: "ghost", label: "Ghost" },
              { value: "white", label: "White" },
            ]} />
          </div>
        </div>
      ))}
      <button onClick={add} style={{ width: "100%", padding: "6px", background: "#1e293b", color: "#60a5fa", border: "1px dashed #334155", borderRadius: 6, cursor: "pointer", fontSize: 12 }}>
        + Add Button
      </button>
    </div>
  );
}

function ContentTab({ section, content, onChange, media }: { section: BuilderSection; content: any; onChange: (c: any) => void; media: any[] }) {
  const set = (k: string, v: any) => onChange({ ...content, [k]: v });

  const common = (
    <>
      <Field label="Heading"><Inp value={content.heading} onChange={(v: string) => set("heading", v)} placeholder="Section heading" /></Field>
      <Field label="Subheading"><Inp value={content.subheading} onChange={(v: string) => set("subheading", v)} placeholder="SMALL LABEL ABOVE" /></Field>
      <Field label="Description"><Textarea value={content.description} onChange={(v: string) => set("description", v)} placeholder="Section description..." /></Field>
    </>
  );

  switch (section.type) {
    case "hero":
      return (
        <div>
          {common}
          <Field label="Layout">
            <Sel value={content.layout || "centered"} onChange={v => set("layout", v)} options={[
              { value: "centered", label: "Centered" }, { value: "split", label: "Split (Text + Image)" }, { value: "left", label: "Left Aligned" },
            ]} />
          </Field>
          <Field label="Hero Image"><MediaSelectInp value={content.imageUrl} onChange={(v: string) => set("imageUrl", v)} media={media} type="image" placeholder="https://..." /></Field>
          <Field label="Buttons"><ButtonsEditor buttons={content.buttons} onChange={v => set("buttons", v)} /></Field>
        </div>
      );

    case "about":
      return (
        <div>
          {common}
          <Field label="Layout">
            <Sel value={content.layout || "left"} onChange={v => set("layout", v)} options={[
              { value: "left", label: "Image Left" }, { value: "right", label: "Image Right" },
            ]} />
          </Field>
          <Field label="Image"><MediaSelectInp value={content.imageUrl} onChange={(v: string) => set("imageUrl", v)} media={media} type="image" placeholder="https://..." /></Field>
          <Field label="Buttons"><ButtonsEditor buttons={content.buttons} onChange={v => set("buttons", v)} /></Field>
        </div>
      );

    case "services":
    case "features":
    case "cards":
    case "products":
      return (
        <div>
          {common}
          <Field label="Items">
            <ItemList
              items={content.items || []}
              onChange={v => set("items", v)}
              media={media}
              fields={[
                { key: "icon", label: "Icon (emoji)" },
                { key: "title", label: "Title" },
                { key: "description", label: "Description", type: "textarea" },
                { key: "imageUrl", label: "Image", type: "image" },
                { key: "url", label: "Link URL" },
                { key: "badge", label: "Badge" },
              ]}
            />
          </Field>
        </div>
      );

    case "team":
      return (
        <div>
          {common}
          <Field label="Team Members">
            <ItemList
              items={content.team || []}
              onChange={v => set("team", v)}
              media={media}
              fields={[
                { key: "name", label: "Name" },
                { key: "role", label: "Role / Title" },
                { key: "bio", label: "Bio", type: "textarea" },
                { key: "imageUrl", label: "Photo", type: "image" },
              ]}
            />
          </Field>
        </div>
      );

    case "testimonials":
      return (
        <div>
          {common}
          <Field label="Testimonials">
            <ItemList
              items={content.testimonials || []}
              onChange={v => set("testimonials", v)}
              media={media}
              fields={[
                { key: "name", label: "Name" },
                { key: "role", label: "Role" },
                { key: "company", label: "Company" },
                { key: "quote", label: "Quote", type: "textarea" },
                { key: "rating", label: "Rating (1-5)" },
                { key: "avatar", label: "Avatar", type: "image" },
              ]}
            />
          </Field>
        </div>
      );

    case "faq":
      return (
        <div>
          {common}
          <Field label="FAQ Items">
            <ItemList
              items={content.faqs || []}
              onChange={v => set("faqs", v)}
              media={media}
              fields={[
                { key: "question", label: "Question" },
                { key: "answer", label: "Answer", type: "textarea" },
              ]}
            />
          </Field>
        </div>
      );

    case "stats":
      return (
        <div>
          {common}
          <Field label="Stats">
            <ItemList
              items={content.stats || []}
              onChange={v => set("stats", v)}
              media={media}
              fields={[
                { key: "value", label: "Value (number)" },
                { key: "suffix", label: "Suffix (e.g. +, %)" },
                { key: "prefix", label: "Prefix (e.g. $)" },
                { key: "label", label: "Label" },
              ]}
            />
          </Field>
        </div>
      );

    case "pricing":
      return (
        <div>
          {common}
          <Field label="Pricing Plans">
            <ItemList
              items={content.pricing || []}
              onChange={v => set("pricing", v)}
              media={media}
              fields={[
                { key: "name", label: "Plan Name" },
                { key: "price", label: "Price (e.g. $29)" },
                { key: "period", label: "Period (e.g. /month)" },
                { key: "description", label: "Description", type: "textarea" },
                { key: "badge", label: "Badge (e.g. Most Popular)" },
                { key: "buttonLabel", label: "Button Label" },
                { key: "buttonUrl", label: "Button URL" },
              ]}
            />
          </Field>
        </div>
      );

    case "timeline":
      return (
        <div>
          {common}
          <Field label="Timeline Events">
            <ItemList
              items={content.timeline || []}
              onChange={v => set("timeline", v)}
              media={media}
              fields={[
                { key: "year", label: "Year / Label" },
                { key: "title", label: "Title" },
                { key: "description", label: "Description", type: "textarea" },
              ]}
            />
          </Field>
        </div>
      );

    case "gallery":
      return (
        <div>
          {common}
          <Field label="Gallery Images">
            <ItemList
              items={content.gallery || []}
              onChange={v => set("gallery", v)}
              media={media}
              fields={[
                { key: "url", label: "Image", type: "image" },
                { key: "alt", label: "Alt Text" },
                { key: "caption", label: "Caption" },
              ]}
            />
          </Field>
        </div>
      );

    case "video":
      return (
        <div>
          {common}
          <Field label="Video Type">
            <Sel value={content.videoType || "youtube"} onChange={v => set("videoType", v)} options={[
              { value: "youtube", label: "YouTube" }, { value: "vimeo", label: "Vimeo" }, { value: "upload", label: "Uploaded Video" },
            ]} />
          </Field>
          <Field label="YouTube/Vimeo ID"><Inp value={content.videoId} onChange={(v: string) => set("videoId", v)} placeholder="e.g. dQw4w9WgXcQ" /></Field>
          <Field label="Direct Video URL"><MediaSelectInp value={content.videoUrl} onChange={(v: string) => set("videoUrl", v)} media={media} type="video" placeholder="https://..." /></Field>
        </div>
      );

    case "slider":
      return (
        <div>
          <Field label="Auto Play">
            <Sel value={content.autoplay ? "true" : "false"} onChange={v => set("autoplay", v === "true")} options={[{ value: "true", label: "Yes" }, { value: "false", label: "No" }]} />
          </Field>
          <Field label="Slides">
            <ItemList
              items={content.slides || []}
              onChange={v => set("slides", v)}
              media={media}
              fields={[
                { key: "heading", label: "Heading" },
                { key: "description", label: "Description", type: "textarea" },
                { key: "imageUrl", label: "Image", type: "image" },
                { key: "buttonLabel", label: "Button Label" },
                { key: "buttonUrl", label: "Button URL" },
                { key: "bgColor", label: "BG Color" },
              ]}
            />
          </Field>
        </div>
      );

    case "accordion":
      return (
        <div>
          {common}
          <Field label="Accordion Items">
            <ItemList
              items={content.accordion || []}
              onChange={v => set("accordion", v)}
              media={media}
              fields={[
                { key: "title", label: "Title" },
                { key: "content", label: "Content", type: "textarea" },
              ]}
            />
          </Field>
        </div>
      );

    case "tabs":
      return (
        <div>
          {common}
          <Field label="Tabs">
            <ItemList
              items={content.tabs || []}
              onChange={v => set("tabs", v)}
              media={media}
              fields={[
                { key: "label", label: "Tab Label" },
                { key: "icon", label: "Icon (emoji)" },
                { key: "content", label: "Content", type: "textarea" },
              ]}
            />
          </Field>
        </div>
      );

    case "cta":
      return (
        <div>
          {common}
          <Field label="Buttons"><ButtonsEditor buttons={content.buttons} onChange={v => set("buttons", v)} /></Field>
        </div>
      );

    case "contact-form":
      return (
        <div>
          {common}
          <Field label="Contact Info">
            <ItemList
              items={content.contactInfo || []}
              onChange={v => set("contactInfo", v)}
              media={media}
              fields={[
                { key: "icon", label: "Icon (emoji)" },
                { key: "label", label: "Label" },
                { key: "value", label: "Value" },
              ]}
            />
          </Field>
        </div>
      );

    case "blog-list":
      return (
        <div>
          {common}
          <Field label="Blog Posts">
            <ItemList
              items={content.items || []}
              onChange={v => set("items", v)}
              media={media}
              fields={[
                { key: "title", label: "Title" },
                { key: "description", label: "Excerpt", type: "textarea" },
                { key: "imageUrl", label: "Image", type: "image" },
                { key: "badge", label: "Category" },
                { key: "url", label: "Post URL" },
              ]}
            />
          </Field>
        </div>
      );

    case "custom-html":
      return (
        <div>
          <Field label="Custom HTML">
            <Textarea value={content.html} onChange={(v: string) => set("html", v)} rows={10} placeholder="<div>Your HTML here</div>" />
          </Field>
        </div>
      );

    case "spacer":
      return (
        <Field label="Height (e.g. 60px)">
          <Inp value={content.height} onChange={(v: string) => set("height", v)} placeholder="60px" />
        </Field>
      );

    case "announcement-bar":
      return (
        <div>
          <Field label="Text"><Inp value={content.text} onChange={(v: string) => set("text", v)} /></Field>
          <Field label="Link Label"><Inp value={content.linkLabel} onChange={(v: string) => set("linkLabel", v)} /></Field>
          <Field label="Link URL"><Inp value={content.linkUrl} onChange={(v: string) => set("linkUrl", v)} /></Field>
          <Field label="Background Color"><input type="color" style={{ ...inp, padding: 2, height: 36 }} value={content.bgColor || "#f59e0b"} onChange={e => set("bgColor", e.target.value)} /></Field>
          <Field label="Text Color"><input type="color" style={{ ...inp, padding: 2, height: 36 }} value={content.textColor || "#000000"} onChange={e => set("textColor", e.target.value)} /></Field>
        </div>
      );

    case "columns":
      return (
        <div>
          <Field label="Number of Columns">
            <Sel value={String(content.columns || 2)} onChange={v => set("columns", parseInt(v))} options={[
              { value: "2", label: "2 Columns" }, { value: "3", label: "3 Columns" }, { value: "4", label: "4 Columns" },
            ]} />
          </Field>
          <Field label="Gap (px)"><Inp value={content.gap} onChange={(v: string) => set("gap", v)} placeholder="32px" /></Field>
        </div>
      );

    default:
      return <div style={{ color: "#64748b", fontSize: 12, padding: 8 }}>No settings available for this section type.</div>;
  }
}

interface Props {
  section: BuilderSection;
  forms: any[];
  media: any[];
  onChange: (content: any) => void;
  onMetaChange: (meta: Partial<BuilderSection>) => void;
}

export default function SectionSettingsPanel({ section, forms, media, onChange, onMetaChange }: Props) {
  const [tab, setTab] = useState<"content" | "style" | "meta">("content");
  const content = section.content ?? {};

  const tabBtn = (t: typeof tab, label: string) => (
    <button onClick={() => setTab(t)} style={{
      flex: 1, padding: "8px 4px", border: "none", cursor: "pointer", fontSize: 11,
      fontWeight: 600, background: tab === t ? "#1e293b" : "transparent",
      color: tab === t ? "#60a5fa" : "#64748b",
      borderBottom: tab === t ? "2px solid #3b82f6" : "2px solid transparent",
    }}>{label}</button>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" }}>
      <div style={{ display: "flex", borderBottom: "1px solid #1e293b", background: "#0f172a", flexShrink: 0 }}>
        {tabBtn("content", "Content")}
        {tabBtn("style", "Style")}
        {tabBtn("meta", "Settings")}
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: 12 }}>
        {tab === "content" && <ContentTab section={section} content={content} onChange={onChange} media={media} />}
        {tab === "style" && <StyleTab content={content} onChange={onChange} media={media} />}
        {tab === "meta" && (
          <div>
            <Field label="Section Title (internal)">
              <Inp value={section.title} onChange={(v: string) => onMetaChange({ title: v })} placeholder="e.g. Main Hero" />
            </Field>
            <Field label="CSS Anchor ID">
              <Inp value={section.anchor} onChange={(v: string) => onMetaChange({ anchor: v })} placeholder="e.g. about-us" />
            </Field>
            <Field label="Custom CSS Class">
              <Inp value={section.customClass} onChange={(v: string) => onMetaChange({ customClass: v })} placeholder="my-class" />
            </Field>
            <Field label="Visible">
              <Sel value={section.visible ? "true" : "false"} onChange={v => onMetaChange({ visible: v === "true" })} options={[{ value: "true", label: "Visible" }, { value: "false", label: "Hidden" }]} />
            </Field>
          </div>
        )}
      </div>
    </div>
  );
}
