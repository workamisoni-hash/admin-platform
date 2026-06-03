"use client";

import { DndContext, closestCenter } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { BuilderSection, SectionType, DeviceMode } from "@/types/builder";
import { BLOCKS } from "@/lib/builder-blocks";
import {
  IconGripVertical, IconCopy, IconTrash, IconEye, IconEyeOff,
  IconChevronUp, IconChevronDown, IconPlus,
} from "@tabler/icons-react";
import CanvasSectionPreview from "./CanvasSectionPreview";

interface Props {
  sections: BuilderSection[];
  selectedId: string | null;
  device: DeviceMode;
  onSelect: (id: string) => void;
  onAdd: (type: SectionType) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
  onMove: (id: string, dir: -1 | 1) => void;
  onDragEnd: (event: any) => void;
  sensors: any;
}

const DEVICE_WIDTHS: Record<DeviceMode, string> = {
  desktop: "100%",
  tablet: "768px",
  mobile: "390px",
};

export default function BuilderCanvas({
  sections, selectedId, device, onSelect, onAdd, onDelete, onDuplicate, onMove, onDragEnd, sensors,
}: Props) {
  return (
    <div style={{ width: "100%", padding: "16px 0", minHeight: "100%" }}>
      {/* Device frame */}
      <div style={{
        width: DEVICE_WIDTHS[device],
        maxWidth: "100%",
        margin: "0 auto",
        background: "#fff",
        minHeight: "calc(100vh - 84px)",
        borderRadius: device !== "desktop" ? 12 : 0,
        overflow: "hidden",
        boxShadow: device !== "desktop" ? "0 0 0 2px #334155, 0 8px 32px rgba(0,0,0,0.4)" : "none",
        transition: "width 0.3s ease",
        position: "relative",
      }}>
        {sections.length === 0 ? (
          <EmptyCanvas onAdd={onAdd} />
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext items={sections.map((s) => s.id)} strategy={verticalListSortingStrategy}>
              {sections.map((section, idx) => (
                <SortableCanvasSection
                  key={section.id}
                  section={section}
                  selected={selectedId === section.id}
                  isFirst={idx === 0}
                  isLast={idx === sections.length - 1}
                  onSelect={() => onSelect(section.id)}
                  onDelete={() => onDelete(section.id)}
                  onDuplicate={() => onDuplicate(section.id)}
                  onMoveUp={() => onMove(section.id, -1)}
                  onMoveDown={() => onMove(section.id, 1)}
                />
              ))}
            </SortableContext>
          </DndContext>
        )}
      </div>
    </div>
  );
}

function SortableCanvasSection({ section, selected, isFirst, isLast, onSelect, onDelete, onDuplicate, onMoveUp, onMoveDown }: {
  section: BuilderSection;
  selected: boolean;
  isFirst: boolean;
  isLast: boolean;
  onSelect: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: section.id });
  const block = BLOCKS.find((b) => b.type === section.type);

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.4 : section.visible ? 1 : 0.4,
        position: "relative",
        outline: selected ? "2px solid #3b82f6" : "2px solid transparent",
        outlineOffset: -2,
        cursor: "pointer",
      }}
      onClick={onSelect}
    >
      {/* Section toolbar */}
      {selected && (
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0, zIndex: 50,
          display: "flex", alignItems: "center", justifyContent: "space-between",
          background: "#3b82f6", padding: "4px 8px",
        }}
          onClick={(e) => e.stopPropagation()}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span {...attributes} {...listeners} style={{ cursor: "grab", color: "#fff", display: "flex" }}>
              <IconGripVertical size={14} />
            </span>
            <span style={{ fontSize: 12, color: "#fff", fontWeight: 600 }}>
              {block?.icon} {section.title || block?.label}
            </span>
          </div>
          <div style={{ display: "flex", gap: 2 }}>
            <ToolbarBtn onClick={onMoveUp} disabled={isFirst} title="Move Up"><IconChevronUp size={13} /></ToolbarBtn>
            <ToolbarBtn onClick={onMoveDown} disabled={isLast} title="Move Down"><IconChevronDown size={13} /></ToolbarBtn>
            <ToolbarBtn onClick={onDuplicate} title="Duplicate"><IconCopy size={13} /></ToolbarBtn>
            <ToolbarBtn onClick={onDelete} title="Delete" danger><IconTrash size={13} /></ToolbarBtn>
          </div>
        </div>
      )}

      {/* Invisible section label when not selected */}
      {!selected && (
        <div style={{
          position: "absolute", top: 4, left: 4, zIndex: 10,
          background: "rgba(0,0,0,0.5)", borderRadius: 4, padding: "2px 6px",
          fontSize: 10, color: "#fff", opacity: 0, transition: "opacity 0.2s",
          pointerEvents: "none",
        }}
          className="section-label">
          {block?.icon} {section.title || block?.label}
        </div>
      )}

      {/* Section content preview */}
      <div style={{ paddingTop: selected ? 28 : 0 }}>
        <CanvasSectionPreview section={section} />
      </div>
    </div>
  );
}

function ToolbarBtn({ onClick, disabled, title, danger, children }: {
  onClick: () => void; disabled?: boolean; title?: string; danger?: boolean; children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      style={{
        background: danger ? "rgba(239,68,68,0.8)" : "rgba(255,255,255,0.15)",
        border: "none", borderRadius: 4, padding: "3px 6px", cursor: disabled ? "not-allowed" : "pointer",
        color: "#fff", opacity: disabled ? 0.4 : 1, display: "flex", alignItems: "center",
      }}
    >
      {children}
    </button>
  );
}

function EmptyCanvas({ onAdd }: { onAdd: (type: SectionType) => void }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 400, padding: 40, color: "#94a3b8" }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>🏗️</div>
      <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 8, color: "#1e293b" }}>Start Building</div>
      <div style={{ fontSize: 14, color: "#64748b", marginBottom: 24, textAlign: "center" }}>
        Add sections from the left panel to start building your page
      </div>
      <button
        onClick={() => onAdd("hero")}
        style={{
          display: "flex", alignItems: "center", gap: 8, padding: "10px 20px",
          background: "#3b82f6", color: "#fff", border: "none", borderRadius: 8,
          cursor: "pointer", fontSize: 14, fontWeight: 600,
        }}
      >
        <IconPlus size={16} /> Add Hero Section
      </button>
    </div>
  );
}
