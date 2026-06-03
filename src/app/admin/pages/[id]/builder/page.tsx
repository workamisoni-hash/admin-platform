"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  DndContext, closestCenter, PointerSensor, useSensor, useSensors, DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext, verticalListSortingStrategy, useSortable, arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { BuilderSection, SectionType, DeviceMode } from "@/types/builder";
import { BLOCKS, BLOCK_CATEGORIES } from "@/lib/builder-blocks";
import SectionSettingsPanel from "./SectionSettingsPanel";
import BuilderCanvas from "./BuilderCanvas";
import {
  IconDeviceFloppy, IconEye, IconDeviceDesktop, IconDeviceTablet,
  IconDeviceMobile, IconArrowLeft, IconPlus, IconSettings,
  IconStack2, IconX, IconCheck, IconHistory, IconSeo,
} from "@tabler/icons-react";
import { v4 as uuidv4 } from "uuid";

type PanelTab = "blocks" | "layers" | "settings" | "seo";

export default function PageBuilderPage() {
  const { id: pageId } = useParams<{ id: string }>();
  const router = useRouter();

  const [page, setPage] = useState<any>(null);
  const [sections, setSections] = useState<BuilderSection[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [device, setDevice] = useState<DeviceMode>("desktop");
  const [panelTab, setPanelTab] = useState<PanelTab>("blocks");
  const [blockCategory, setBlockCategory] = useState("Layout");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [seoForm, setSeoForm] = useState({ metaTitle: "", metaDesc: "", ogImage: "", canonical: "", robots: "index, follow" });
  const [pageSettings, setPageSettings] = useState({ customCss: "", customJs: "", status: "draft" });
  const [forms, setForms] = useState<any[]>([]);
  const [media, setMedia] = useState<any[]>([]);
  const [versions, setVersions] = useState<any[]>([]);
  const [showVersions, setShowVersions] = useState(false);
  const autoSaveRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  // Load page data
  useEffect(() => {
    fetch(`/api/admin/pages/${pageId}`)
      .then(async (r) => {
        const text = await r.text();
        if (!text) return { success: false };
        try { return JSON.parse(text); } catch { return { success: false }; }
      })
      .then((d) => {
        if (!d.success) return;
        const p = d.data;
        setPage(p);
        setSections((p.sections ?? []).map((s: any) => ({ ...s, content: s.content ?? {} })));
        setSeoForm({
          metaTitle: p.seoSettings?.[0]?.metaTitle ?? p.title ?? "",
          metaDesc: p.seoSettings?.[0]?.metaDesc ?? "",
          ogImage: p.seoSettings?.[0]?.ogImage ?? "",
          canonical: p.seoSettings?.[0]?.canonical ?? "",
          robots: p.seoSettings?.[0]?.robots ?? "index, follow",
        });
        setPageSettings({ customCss: "", customJs: "", status: p.status });
        setVersions(p.versions ?? []);
      });
    fetch(`/api/admin/forms?limit=100`).then(async (r) => {
      const text = await r.text();
      try { return JSON.parse(text); } catch { return { success: false }; }
    }).then((d) => { if (d.success) setForms(d.data?.data ?? []); });
    
    fetch(`/api/admin/media?limit=200`).then(async (r) => {
      const text = await r.text();
      try { return JSON.parse(text); } catch { return { success: false }; }
    }).then((d) => { if (d.success) setMedia(d.data?.data ?? []); });
  }, [pageId]);

  // Auto-save after 3s of inactivity
  const triggerAutoSave = useCallback(() => {
    if (autoSaveRef.current) clearTimeout(autoSaveRef.current);
    autoSaveRef.current = setTimeout(() => handleSave(true), 3000);
  }, [sections]);

  const selectedSection = sections.find((s) => s.id === selectedId) ?? null;

  function addSection(type: SectionType) {
    const block = BLOCKS.find((b) => b.type === type);
    if (!block) return;
    const newSection: BuilderSection = {
      id: uuidv4(),
      type,
      title: block.label,
      content: { ...block.defaultContent },
      order: sections.length,
      visible: true,
    };
    const updated = [...sections, newSection];
    setSections(updated);
    setSelectedId(newSection.id);
    setPanelTab("settings");
    triggerAutoSave();
  }

  function updateSection(id: string, content: any) {
    setSections((prev) => prev.map((s) => s.id === id ? { ...s, content } : s));
    triggerAutoSave();
  }

  function updateSectionMeta(id: string, meta: Partial<BuilderSection>) {
    setSections((prev) => prev.map((s) => s.id === id ? { ...s, ...meta } : s));
    triggerAutoSave();
  }

  function duplicateSection(id: string) {
    const idx = sections.findIndex((s) => s.id === id);
    if (idx === -1) return;
    const orig = sections[idx];
    const copy: BuilderSection = { ...orig, id: uuidv4(), title: `${orig.title} (Copy)`, order: idx + 1 };
    const updated = [...sections.slice(0, idx + 1), copy, ...sections.slice(idx + 1)].map((s, i) => ({ ...s, order: i }));
    setSections(updated);
    setSelectedId(copy.id);
    triggerAutoSave();
  }

  function deleteSection(id: string) {
    setSections((prev) => prev.filter((s) => s.id !== id).map((s, i) => ({ ...s, order: i })));
    if (selectedId === id) setSelectedId(null);
    triggerAutoSave();
  }

  function moveSection(id: string, dir: -1 | 1) {
    const idx = sections.findIndex((s) => s.id === id);
    const newIdx = idx + dir;
    if (newIdx < 0 || newIdx >= sections.length) return;
    const updated = arrayMove(sections, idx, newIdx).map((s, i) => ({ ...s, order: i }));
    setSections(updated);
    triggerAutoSave();
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = sections.findIndex((s) => s.id === active.id);
    const newIdx = sections.findIndex((s) => s.id === over.id);
    const updated = arrayMove(sections, oldIdx, newIdx).map((s, i) => ({ ...s, order: i }));
    setSections(updated);
    triggerAutoSave();
  }

  async function handleSave(silent = false) {
    if (!silent) setSaving(true);
    const res = await fetch(`/api/admin/pages/${pageId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: pageSettings.status,
        sections: sections.map((s, i) => ({
          id: s.id, type: s.type, title: s.title,
          content: s.content, order: i, visible: s.visible,
        })),
        seo: seoForm,
        customCss: pageSettings.customCss,
        customJs: pageSettings.customJs,
      }),
    });
    const text = await res.text();
    let d = { success: false };
    if (text) {
      try { d = JSON.parse(text); } catch {}
    }
    if (!silent) {
      setSaving(false);
      if (d.success) { setSaved(true); setTimeout(() => setSaved(false), 2000); }
    }
  }

  async function restoreVersion(versionId: string) {
    const v = versions.find((v) => v.id === versionId);
    if (!v?.content?.sections) return;
    setSections(v.content.sections);
    setShowVersions(false);
    triggerAutoSave();
  }

  const previewUrl = page ? `/site/${page.website?.slug ?? ""}/${page.slug}` : "#";

  if (!page) {
    return (
      <div className="d-flex align-items-center justify-content-center" style={{ height: "100vh" }}>
        <div className="spinner-border text-primary" />
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", overflow: "hidden", background: "#0f172a" }}>
      {/* ── Top Bar ── */}
      <div style={{
        height: 52, background: "#1e293b", borderBottom: "1px solid #334155",
        display: "flex", alignItems: "center", padding: "0 12px", gap: 8, flexShrink: 0, zIndex: 100,
      }}>
        <button className="btn btn-sm btn-ghost-secondary" onClick={() => router.push("/admin/pages")}
          style={{ color: "#94a3b8" }}>
          <IconArrowLeft size={16} />
        </button>
        <div style={{ color: "#f1f5f9", fontWeight: 600, fontSize: 14, marginRight: 8 }}>
          {page.title}
          <span style={{ marginLeft: 8, fontSize: 11, color: "#64748b", fontWeight: 400 }}>
            /{page.slug}
          </span>
        </div>

        {/* Status badge */}
        <select
          value={pageSettings.status}
          onChange={(e) => setPageSettings({ ...pageSettings, status: e.target.value })}
          style={{ fontSize: 11, padding: "2px 6px", borderRadius: 4, border: "1px solid #334155", background: "#0f172a", color: "#94a3b8", cursor: "pointer" }}
        >
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="inactive">Inactive</option>
        </select>

        <div style={{ flex: 1 }} />

        {/* Device switcher */}
        <div style={{ display: "flex", gap: 2, background: "#0f172a", borderRadius: 6, padding: 2 }}>
          {([["desktop", IconDeviceDesktop], ["tablet", IconDeviceTablet], ["mobile", IconDeviceMobile]] as const).map(([d, Icon]) => (
            <button key={d} onClick={() => setDevice(d)}
              style={{
                padding: "4px 8px", borderRadius: 4, border: "none", cursor: "pointer",
                background: device === d ? "#334155" : "transparent",
                color: device === d ? "#f1f5f9" : "#64748b",
              }}>
              <Icon size={16} />
            </button>
          ))}
        </div>

        <div style={{ width: 1, height: 24, background: "#334155" }} />

        {/* Versions */}
        <button className="btn btn-sm" onClick={() => setShowVersions(true)}
          style={{ background: "transparent", color: "#94a3b8", border: "1px solid #334155", fontSize: 12 }}>
          <IconHistory size={14} style={{ marginRight: 4 }} />Versions
        </button>

        {/* Preview */}
        <a href={previewUrl} target="_blank" rel="noreferrer"
          className="btn btn-sm"
          style={{ background: "transparent", color: "#94a3b8", border: "1px solid #334155", fontSize: 12 }}>
          <IconEye size={14} style={{ marginRight: 4 }} />Preview
        </a>

        {/* Save */}
        <button className="btn btn-sm btn-primary" onClick={() => handleSave(false)} disabled={saving}
          style={{ fontSize: 12, minWidth: 90 }}>
          {saving ? <span className="spinner-border spinner-border-sm me-1" /> : saved ? <IconCheck size={14} style={{ marginRight: 4 }} /> : <IconDeviceFloppy size={14} style={{ marginRight: 4 }} />}
          {saved ? "Saved!" : saving ? "Saving..." : "Save"}
        </button>
      </div>

      {/* ── Main Layout ── */}
      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>

        {/* ── Left Panel ── */}
        <div style={{
          width: 260, background: "#1e293b", borderRight: "1px solid #334155",
          display: "flex", flexDirection: "column", flexShrink: 0, overflow: "hidden",
        }}>
          {/* Panel tabs */}
          <div style={{ display: "flex", borderBottom: "1px solid #334155" }}>
            {([
              ["blocks", IconPlus, "Blocks"],
              ["layers", IconStack2, "Layers"],
              ["seo", IconSeo, "SEO"],
            ] as const).map(([tab, Icon, label]) => (
              <button key={tab} onClick={() => setPanelTab(tab)}
                style={{
                  flex: 1, padding: "10px 4px", border: "none", cursor: "pointer", fontSize: 11,
                  background: panelTab === tab ? "#0f172a" : "transparent",
                  color: panelTab === tab ? "#60a5fa" : "#64748b",
                  borderBottom: panelTab === tab ? "2px solid #60a5fa" : "2px solid transparent",
                  display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
                }}>
                <Icon size={15} />
                {label}
              </button>
            ))}
          </div>

          <div style={{ flex: 1, overflowY: "auto" }}>
            {/* Blocks Panel */}
            {panelTab === "blocks" && (
              <div>
                <div style={{ padding: "8px 8px 4px", display: "flex", flexWrap: "wrap", gap: 4 }}>
                  {BLOCK_CATEGORIES.map((cat) => (
                    <button key={cat} onClick={() => setBlockCategory(cat)}
                      style={{
                        padding: "3px 8px", borderRadius: 12, border: "none", cursor: "pointer", fontSize: 11,
                        background: blockCategory === cat ? "#3b82f6" : "#334155",
                        color: blockCategory === cat ? "#fff" : "#94a3b8",
                      }}>
                      {cat}
                    </button>
                  ))}
                </div>
                <div style={{ padding: "4px 8px" }}>
                  {BLOCKS.filter((b) => b.category === blockCategory).map((block) => (
                    <button key={block.type} onClick={() => addSection(block.type as SectionType)}
                      style={{
                        width: "100%", display: "flex", alignItems: "center", gap: 10,
                        padding: "8px 10px", marginBottom: 2, borderRadius: 6, border: "none",
                        background: "transparent", cursor: "pointer", textAlign: "left",
                        color: "#cbd5e1", fontSize: 13,
                        transition: "background 0.15s",
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "#334155")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                    >
                      <span style={{ fontSize: 18, width: 28, textAlign: "center" }}>{block.icon}</span>
                      <span>{block.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Layers Panel */}
            {panelTab === "layers" && (
              <div style={{ padding: "8px" }}>
                <div style={{ fontSize: 11, color: "#64748b", padding: "4px 8px 8px", textTransform: "uppercase", letterSpacing: 1 }}>
                  {sections.length} Sections
                </div>
                {sections.length === 0 && (
                  <div style={{ color: "#475569", fontSize: 12, textAlign: "center", padding: "24px 8px" }}>
                    No sections yet.<br />Add blocks from the Blocks tab.
                  </div>
                )}
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                  <SortableContext items={sections.map((s) => s.id)} strategy={verticalListSortingStrategy}>
                    {sections.map((section) => (
                      <LayerItem
                        key={section.id}
                        section={section}
                        selected={selectedId === section.id}
                        onSelect={() => { setSelectedId(section.id); setPanelTab("settings"); }}
                        onToggleVisible={() => updateSectionMeta(section.id, { visible: !section.visible })}
                        onDelete={() => deleteSection(section.id)}
                      />
                    ))}
                  </SortableContext>
                </DndContext>
              </div>
            )}

            {/* SEO Panel */}
            {panelTab === "seo" && (
              <div style={{ padding: "12px" }}>
                <div style={{ fontSize: 11, color: "#64748b", marginBottom: 12, textTransform: "uppercase", letterSpacing: 1 }}>Page SEO</div>
                {[
                  { key: "metaTitle", label: "Meta Title", placeholder: "Page title for search engines" },
                  { key: "metaDesc", label: "Meta Description", placeholder: "Brief description (150-160 chars)", textarea: true },
                  { key: "ogImage", label: "OG Image URL", placeholder: "https://..." },
                  { key: "canonical", label: "Canonical URL", placeholder: "https://..." },
                ].map(({ key, label, placeholder, textarea }) => (
                  <div key={key} style={{ marginBottom: 12 }}>
                    <label style={{ fontSize: 11, color: "#94a3b8", display: "block", marginBottom: 4 }}>{label}</label>
                    {textarea ? (
                      <textarea
                        rows={3}
                        value={(seoForm as any)[key]}
                        onChange={(e) => setSeoForm({ ...seoForm, [key]: e.target.value })}
                        placeholder={placeholder}
                        style={inputStyle}
                      />
                    ) : (
                      <input
                        value={(seoForm as any)[key]}
                        onChange={(e) => setSeoForm({ ...seoForm, [key]: e.target.value })}
                        placeholder={placeholder}
                        style={inputStyle}
                      />
                    )}
                  </div>
                ))}
                <div style={{ marginBottom: 12 }}>
                  <label style={{ fontSize: 11, color: "#94a3b8", display: "block", marginBottom: 4 }}>Robots</label>
                  <select value={seoForm.robots} onChange={(e) => setSeoForm({ ...seoForm, robots: e.target.value })} style={inputStyle}>
                    <option value="index, follow">index, follow</option>
                    <option value="noindex, follow">noindex, follow</option>
                    <option value="index, nofollow">index, nofollow</option>
                    <option value="noindex, nofollow">noindex, nofollow</option>
                  </select>
                </div>
                <div style={{ marginBottom: 12 }}>
                  <label style={{ fontSize: 11, color: "#94a3b8", display: "block", marginBottom: 4 }}>Custom CSS</label>
                  <textarea rows={4} value={pageSettings.customCss}
                    onChange={(e) => setPageSettings({ ...pageSettings, customCss: e.target.value })}
                    placeholder="/* page-specific CSS */"
                    style={{ ...inputStyle, fontFamily: "monospace", fontSize: 11 }} />
                </div>
                <div>
                  <label style={{ fontSize: 11, color: "#94a3b8", display: "block", marginBottom: 4 }}>Custom JS</label>
                  <textarea rows={3} value={pageSettings.customJs}
                    onChange={(e) => setPageSettings({ ...pageSettings, customJs: e.target.value })}
                    placeholder="// page-specific JS"
                    style={{ ...inputStyle, fontFamily: "monospace", fontSize: 11 }} />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── Center Canvas ── */}
        <div style={{ flex: 1, overflow: "auto", background: "#0f172a", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <BuilderCanvas
            sections={sections}
            selectedId={selectedId}
            device={device}
            onSelect={(id) => { setSelectedId(id); setPanelTab("settings"); }}
            onAdd={addSection}
            onDelete={deleteSection}
            onDuplicate={duplicateSection}
            onMove={moveSection}
            onDragEnd={handleDragEnd}
            sensors={sensors}
          />
        </div>

        {/* ── Right Settings Panel ── */}
        <div style={{
          width: 300, background: "#1e293b", borderLeft: "1px solid #334155",
          display: "flex", flexDirection: "column", flexShrink: 0, overflow: "hidden",
        }}>
          <div style={{ padding: "12px 16px", borderBottom: "1px solid #334155", display: "flex", alignItems: "center", gap: 8 }}>
            <IconSettings size={14} style={{ color: "#64748b" }} />
            <span style={{ fontSize: 13, color: "#94a3b8", fontWeight: 600 }}>
              {selectedSection ? selectedSection.title || selectedSection.type : "Section Settings"}
            </span>
            {selectedSection && (
              <button onClick={() => setSelectedId(null)}
                style={{ marginLeft: "auto", background: "none", border: "none", color: "#64748b", cursor: "pointer" }}>
                <IconX size={14} />
              </button>
            )}
          </div>
          <div style={{ flex: 1, overflowY: "auto" }}>
            {selectedSection ? (
              <SectionSettingsPanel
                section={selectedSection}
                forms={forms}
                media={media}
                onChange={(content) => updateSection(selectedSection.id, content)}
                onMetaChange={(meta) => updateSectionMeta(selectedSection.id, meta)}
              />
            ) : (
              <div style={{ padding: 24, color: "#475569", fontSize: 13, textAlign: "center" }}>
                <IconSettings size={32} style={{ marginBottom: 8, opacity: 0.3 }} />
                <div>Select a section to edit its settings</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Version History Modal ── */}
      {showVersions && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ background: "#1e293b", borderRadius: 12, width: 480, maxHeight: "70vh", overflow: "hidden", display: "flex", flexDirection: "column", border: "1px solid #334155" }}>
            <div style={{ padding: "16px 20px", borderBottom: "1px solid #334155", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ color: "#f1f5f9", fontWeight: 600 }}>Version History</span>
              <button onClick={() => setShowVersions(false)} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer" }}><IconX size={16} /></button>
            </div>
            <div style={{ overflowY: "auto", flex: 1 }}>
              {versions.length === 0 ? (
                <div style={{ padding: 24, color: "#475569", textAlign: "center", fontSize: 13 }}>No versions saved yet.</div>
              ) : versions.map((v) => (
                <div key={v.id} style={{ padding: "12px 20px", borderBottom: "1px solid #1e293b", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div>
                    <div style={{ color: "#f1f5f9", fontSize: 13 }}>Version {v.version}</div>
                    <div style={{ color: "#64748b", fontSize: 11 }}>{new Date(v.createdAt).toLocaleString()}</div>
                  </div>
                  <button onClick={() => restoreVersion(v.id)}
                    style={{ fontSize: 12, padding: "4px 12px", borderRadius: 6, border: "1px solid #334155", background: "transparent", color: "#60a5fa", cursor: "pointer" }}>
                    Restore
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Layer Item (sortable) ──────────────────────────────────────────────────────

function LayerItem({ section, selected, onSelect, onToggleVisible, onDelete }: {
  section: BuilderSection;
  selected: boolean;
  onSelect: () => void;
  onToggleVisible: () => void;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: section.id });
  const block = BLOCKS.find((b) => b.type === section.type);

  return (
    <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 }}>
      <div
        onClick={onSelect}
        style={{
          display: "flex", alignItems: "center", gap: 8, padding: "7px 8px",
          borderRadius: 6, marginBottom: 2, cursor: "pointer",
          background: selected ? "#1d4ed8" : "transparent",
          border: selected ? "1px solid #3b82f6" : "1px solid transparent",
        }}
        onMouseEnter={(e) => { if (!selected) e.currentTarget.style.background = "#334155"; }}
        onMouseLeave={(e) => { if (!selected) e.currentTarget.style.background = "transparent"; }}
      >
        <span {...attributes} {...listeners} style={{ cursor: "grab", color: "#475569", fontSize: 12 }}>⠿</span>
        <span style={{ fontSize: 14 }}>{block?.icon ?? "📦"}</span>
        <span style={{ flex: 1, fontSize: 12, color: selected ? "#fff" : "#cbd5e1", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {section.title || block?.label || section.type}
        </span>
        <button onClick={(e) => { e.stopPropagation(); onToggleVisible(); }}
          style={{ background: "none", border: "none", cursor: "pointer", color: section.visible ? "#60a5fa" : "#475569", padding: 2, fontSize: 12 }}>
          {section.visible ? "👁" : "🚫"}
        </button>
        <button onClick={(e) => { e.stopPropagation(); onDelete(); }}
          style={{ background: "none", border: "none", cursor: "pointer", color: "#ef4444", padding: 2, fontSize: 12 }}>
          ✕
        </button>
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: "100%", padding: "6px 8px", borderRadius: 6,
  border: "1px solid #334155", background: "#0f172a",
  color: "#f1f5f9", fontSize: 12, outline: "none",
  resize: "vertical" as const,
};
