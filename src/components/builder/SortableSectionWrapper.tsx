"use client";

import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { IconGripVertical as GripVertical, IconTrash as Trash2, IconCopy as Copy } from '@tabler/icons-react';
import { useBuilder } from './BuilderContext';

export default function SortableSectionWrapper({ id, children }: { id: string, children: React.ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const { removeSection } = useBuilder();

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 10 : 1,
    position: 'relative' as const,
  };

  return (
    <div ref={setNodeRef} style={style} className="sortable-wrapper">
      <div className="section-controls">
        <div className="drag-handle" {...attributes} {...listeners}>
          <GripVertical size={16} />
        </div>
        <div className="divider" />
        <button className="control-btn" onClick={() => {}} title="Duplicate">
          <Copy size={14} />
        </button>
        <button className="control-btn delete" onClick={() => removeSection(id)} title="Delete">
          <Trash2 size={14} />
        </button>
      </div>
      
      {children}

      <style jsx>{`
        .sortable-wrapper {
          position: relative;
        }
        .section-controls {
          position: absolute;
          left: -40px;
          top: 0;
          background: #fff;
          border: 1px solid #e2e8f0;
          border-radius: 6px;
          display: flex;
          flex-direction: column;
          padding: 4px;
          opacity: 0;
          transition: opacity 0.2s;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
          z-index: 20;
        }
        .sortable-wrapper:hover .section-controls {
          opacity: 1;
        }
        .drag-handle {
          cursor: grab;
          padding: 6px;
          color: #94a3b8;
        }
        .drag-handle:active {
          cursor: grabbing;
        }
        .divider {
          height: 1px;
          background: #e2e8f0;
          margin: 4px 0;
        }
        .control-btn {
          padding: 6px;
          border: none;
          background: transparent;
          color: #64748b;
          cursor: pointer;
          border-radius: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .control-btn:hover {
          background: #f1f5f9;
          color: #2563eb;
        }
        .control-btn.delete:hover {
          background: #fee2e2;
          color: #ef4444;
        }
      `}</style>
    </div>
  );
}
