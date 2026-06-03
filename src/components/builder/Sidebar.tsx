"use client";

import React, { useState } from 'react';
import { useBuilder } from './BuilderContext';
import { IconLayout as Layout, IconSquare as Square, IconTypography as Type, IconPhoto as ImageIcon, IconPointer as Button, IconMouse as MousePointer2, IconLayersSubtract as Layers, IconPlus as Plus } from '@tabler/icons-react';

const SECTION_TEMPLATES = [
  { type: 'hero', label: 'Hero Section', icon: Layout },
  { type: 'about', label: 'About Us', icon: Square },
  { type: 'services', label: 'Services', icon: Square },
  { type: 'features', label: 'Features', icon: Square },
  { type: 'testimonials', label: 'Testimonials', icon: Square },
  { type: 'contact', label: 'Contact Form', icon: Square },
];

const ELEMENT_TEMPLATES = [
  { type: 'heading', label: 'Heading', icon: Type },
  { type: 'text', label: 'Paragraph', icon: Type },
  { type: 'image', label: 'Image', icon: ImageIcon },
  { type: 'button', label: 'Button', icon: MousePointer2 },
];

export default function Sidebar() {
  const [activeTab, setActiveTab] = useState<'elements' | 'layers'>('elements');
  const { addSection, state } = useBuilder();

  return (
    <div className="builder-sidebar">
      <div className="sidebar-tabs">
        <button 
          className={`tab ${activeTab === 'elements' ? 'active' : ''}`}
          onClick={() => setActiveTab('elements')}
        >
          <Plus size={18} />
          <span>Add</span>
        </button>
        <button 
          className={`tab ${activeTab === 'layers' ? 'active' : ''}`}
          onClick={() => setActiveTab('layers')}
        >
          <Layers size={18} />
          <span>Layers</span>
        </button>
      </div>

      <div className="sidebar-content">
        {activeTab === 'elements' ? (
          <div className="elements-list">
            <div className="group-title">Sections</div>
            <div className="grid">
              {SECTION_TEMPLATES.map(item => (
                <button key={item.type} className="element-item" onClick={() => addSection(item.type)}>
                  <item.icon size={20} />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>

            <div className="group-title">Basic Elements</div>
            <div className="grid">
              {ELEMENT_TEMPLATES.map(item => (
                <button key={item.type} className="element-item">
                  <item.icon size={20} />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="layers-list">
            {state.sections.map((section, idx) => (
              <div key={section.id} className="layer-item">
                <Layout size={14} />
                <span>{section.type} {idx + 1}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <style jsx>{`
        .builder-sidebar {
          width: 280px;
          background: #fff;
          border-right: 1px solid #e2e8f0;
          display: flex;
          flex-direction: column;
        }
        .sidebar-tabs {
          display: flex;
          border-bottom: 1px solid #e2e8f0;
        }
        .tab {
          flex: 1;
          padding: 12px;
          border: none;
          background: transparent;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-weight: 600;
          font-size: 13px;
          color: #64748b;
          cursor: pointer;
          border-bottom: 2px solid transparent;
        }
        .tab.active {
          color: #2563eb;
          border-bottom-color: #2563eb;
        }
        .sidebar-content {
          flex: 1;
          overflow-y: auto;
          padding: 16px;
        }
        .group-title {
          font-size: 11px;
          text-transform: uppercase;
          font-weight: 700;
          color: #94a3b8;
          margin-bottom: 12px;
          margin-top: 24px;
        }
        .group-title:first-child { margin-top: 0; }
        .grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
        }
        .element-item {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          padding: 12px 8px;
          border-radius: 8px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          transition: all 0.2s;
        }
        .element-item:hover {
          border-color: #2563eb;
          background: #eff6ff;
          color: #2563eb;
        }
        .element-item span {
          font-size: 11px;
          font-weight: 500;
        }
        .layer-item {
          padding: 8px 12px;
          font-size: 13px;
          display: flex;
          align-items: center;
          gap: 8px;
          border-radius: 6px;
          cursor: pointer;
        }
        .layer-item:hover {
          background: #f1f5f9;
        }
      `}</style>
    </div>
  );
}
