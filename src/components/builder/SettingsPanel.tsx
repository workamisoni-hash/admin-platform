"use client";

import React, { useState } from 'react';
import { useBuilder } from './BuilderContext';
import MediaSelector from './MediaSelector';
import {
  IconSettings as Settings,
  IconPalette as Palette,
  IconTypography as Type,
  IconAdjustments as Sliders,
  IconTrash as Trash2,
  IconPhoto,
  IconVideo,
} from '@tabler/icons-react';

export default function SettingsPanel() {
  const { state, updateSection, removeSection } = useBuilder();
  const [activeTab, setActiveTab] = useState<'content' | 'style' | 'advanced'>('content');

  const selectedSection = state.sections.find(s => s.id === state.selectedElementId);

  if (!selectedSection) {
    return (
      <div className="settings-panel empty">
        <div className="empty-state">
          <Settings size={32} />
          <p>Select an element to edit its properties</p>
        </div>
        <style jsx>{`
          .settings-panel {
            width: 320px;
            background: #fff;
            border-left: 1px solid #e2e8f0;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 24px;
            text-align: center;
            color: #94a3b8;
          }
          .empty-state p {
            margin-top: 12px;
            font-size: 14px;
          }
        `}</style>
      </div>
    );
  }

  const handleUpdate = (key: string, value: any) => {
    updateSection(selectedSection.id, {
      settings: { ...(selectedSection.settings || {}), [key]: value }
    });
  };

  return (
    <div className="settings-panel">
      <div className="panel-header">
        <span className="type-badge">{selectedSection.type}</span>
        <h3>Section Settings</h3>
      </div>

      <div className="panel-tabs">
        <button className={`tab ${activeTab === 'content' ? 'active' : ''}`} onClick={() => setActiveTab('content')}>
          <Type size={16} />
          <span className="tab-label">Content</span>
        </button>
        <button className={`tab ${activeTab === 'style' ? 'active' : ''}`} onClick={() => setActiveTab('style')}>
          <Palette size={16} />
          <span className="tab-label">Style</span>
        </button>
        <button className={`tab ${activeTab === 'advanced' ? 'active' : ''}`} onClick={() => setActiveTab('advanced')}>
          <Sliders size={16} />
          <span className="tab-label">Advanced</span>
        </button>
      </div>

      <div className="panel-content">
        {/* ============== CONTENT TAB ============== */}
        {activeTab === 'content' && (
          <div className="settings-group">
            <div className="field">
              <label>Heading</label>
              <input
                type="text"
                value={selectedSection.settings?.heading || ''}
                onChange={(e) => handleUpdate('heading', e.target.value)}
              />
            </div>
            <div className="field">
              <label>Subheading</label>
              <input
                type="text"
                value={selectedSection.settings?.subheading || ''}
                onChange={(e) => handleUpdate('subheading', e.target.value)}
              />
            </div>
            <div className="field">
              <label>Description</label>
              <textarea
                rows={4}
                value={selectedSection.settings?.description || ''}
                onChange={(e) => handleUpdate('description', e.target.value)}
              />
            </div>

            {selectedSection.type === 'hero' && (
              <div className="field">
                <label>Layout</label>
                <select
                  value={selectedSection.settings?.layout || 'center'}
                  onChange={(e) => handleUpdate('layout', e.target.value)}
                >
                  <option value="center">Center</option>
                  <option value="split">Split (Text + Image)</option>
                  <option value="left">Left Aligned</option>
                </select>
              </div>
            )}

            {/* ---- Media Selectors ---- */}
            <div className="media-section">
              <div className="media-section-header">
                <IconPhoto size={14} />
                <span>Section Image</span>
              </div>
              <MediaSelector
                label="Image"
                accept="image"
                value={selectedSection.settings?.imageUrl || ''}
                onChange={(url) => handleUpdate('imageUrl', url)}
              />
            </div>

            <div className="media-section">
              <div className="media-section-header">
                <IconVideo size={14} />
                <span>Section Video</span>
              </div>
              <MediaSelector
                label="Video"
                accept="video"
                value={selectedSection.settings?.videoUrl || ''}
                onChange={(url) => handleUpdate('videoUrl', url)}
              />
            </div>

            {/* CTA Button */}
            {(selectedSection.type === 'hero' || selectedSection.type === 'about' || selectedSection.type === 'contact') && (
              <>
                <div className="field">
                  <label>Button Text</label>
                  <input
                    type="text"
                    value={selectedSection.settings?.buttonText || ''}
                    onChange={(e) => handleUpdate('buttonText', e.target.value)}
                    placeholder="Learn More"
                  />
                </div>
                <div className="field">
                  <label>Button Link</label>
                  <input
                    type="text"
                    value={selectedSection.settings?.buttonUrl || ''}
                    onChange={(e) => handleUpdate('buttonUrl', e.target.value)}
                    placeholder="/about"
                  />
                </div>
              </>
            )}
          </div>
        )}

        {/* ============== STYLE TAB ============== */}
        {activeTab === 'style' && (
          <div className="settings-group">
            {/* Background Media */}
            <div className="media-section">
              <div className="media-section-header">
                <IconPhoto size={14} />
                <span>Background Media</span>
              </div>
              <div className="field">
                <label>Background Type</label>
                <select
                  value={selectedSection.settings?.bgType || 'color'}
                  onChange={(e) => handleUpdate('bgType', e.target.value)}
                >
                  <option value="color">Solid Color</option>
                  <option value="gradient">Gradient</option>
                  <option value="image">Background Image</option>
                  <option value="video">Background Video</option>
                </select>
              </div>

              {(selectedSection.settings?.bgType === 'image') && (
                <MediaSelector
                  label="Background Image"
                  accept="image"
                  value={selectedSection.settings?.bgImageUrl || ''}
                  onChange={(url) => handleUpdate('bgImageUrl', url)}
                />
              )}

              {(selectedSection.settings?.bgType === 'video') && (
                <MediaSelector
                  label="Background Video"
                  accept="video"
                  value={selectedSection.settings?.bgVideoUrl || ''}
                  onChange={(url) => handleUpdate('bgVideoUrl', url)}
                />
              )}
            </div>

            <div className="field">
              <label>Background Color</label>
              <div className="color-field">
                <input
                  type="color"
                  value={selectedSection.settings?.bgColor || '#ffffff'}
                  onChange={(e) => handleUpdate('bgColor', e.target.value)}
                />
                <input
                  type="text"
                  className="color-hex"
                  value={selectedSection.settings?.bgColor || '#ffffff'}
                  onChange={(e) => handleUpdate('bgColor', e.target.value)}
                  placeholder="#ffffff"
                />
              </div>
            </div>
            <div className="field">
              <label>Text Color</label>
              <div className="color-field">
                <input
                  type="color"
                  value={selectedSection.settings?.textColor || '#1d273b'}
                  onChange={(e) => handleUpdate('textColor', e.target.value)}
                />
                <input
                  type="text"
                  className="color-hex"
                  value={selectedSection.settings?.textColor || '#1d273b'}
                  onChange={(e) => handleUpdate('textColor', e.target.value)}
                  placeholder="#1d273b"
                />
              </div>
            </div>
            <div className="field">
              <label>Padding Top/Bottom</label>
              <select
                value={selectedSection.settings?.paddingTop || 'py-5'}
                onChange={(e) => handleUpdate('paddingTop', e.target.value)}
              >
                <option value="py-0">None</option>
                <option value="py-3">Small</option>
                <option value="py-5">Medium</option>
                <option value="py-7">Large</option>
                <option value="py-9">Extra Large</option>
              </select>
            </div>

            {(selectedSection.settings?.bgType === 'image' || selectedSection.settings?.bgType === 'video') && (
              <div className="field">
                <label>Overlay Opacity</label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={selectedSection.settings?.overlayOpacity ?? 40}
                  onChange={(e) => handleUpdate('overlayOpacity', parseInt(e.target.value))}
                />
                <span className="range-value">{selectedSection.settings?.overlayOpacity ?? 40}%</span>
              </div>
            )}
          </div>
        )}

        {/* ============== ADVANCED TAB ============== */}
        {activeTab === 'advanced' && (
          <div className="settings-group">
            <div className="field">
              <label>Section ID (Anchor)</label>
              <input
                type="text"
                value={selectedSection.settings?.anchorId || ''}
                onChange={(e) => handleUpdate('anchorId', e.target.value)}
                placeholder="my-section"
              />
            </div>
            <div className="field">
              <label>Custom CSS Class</label>
              <input
                type="text"
                value={selectedSection.settings?.customClass || ''}
                onChange={(e) => handleUpdate('customClass', e.target.value)}
                placeholder="my-custom-class"
              />
            </div>
            <div className="field">
              <label>Visibility</label>
              <select
                value={selectedSection.visible ? 'visible' : 'hidden'}
                onChange={(e) => updateSection(selectedSection.id, { visible: e.target.value === 'visible' })}
              >
                <option value="visible">Visible</option>
                <option value="hidden">Hidden</option>
              </select>
            </div>
          </div>
        )}
      </div>

      <div className="panel-footer">
        <button className="btn-danger" onClick={() => removeSection(selectedSection.id)}>
          <Trash2 size={16} />
          <span>Delete Section</span>
        </button>
      </div>

      <style jsx>{`
        .settings-panel {
          width: 320px;
          background: #fff;
          border-left: 1px solid #e2e8f0;
          display: flex;
          flex-direction: column;
        }
        .panel-header {
          padding: 20px;
          border-bottom: 1px solid #e2e8f0;
        }
        .type-badge {
          font-size: 10px;
          text-transform: uppercase;
          background: linear-gradient(135deg, #eff6ff, #eef2ff);
          color: #4f46e5;
          padding: 3px 10px;
          border-radius: 6px;
          font-weight: 700;
          display: inline-block;
          margin-bottom: 6px;
          letter-spacing: 0.5px;
        }
        h3 {
          margin: 0;
          font-size: 16px;
          font-weight: 700;
          color: #0f172a;
        }
        .panel-tabs {
          display: flex;
          border-bottom: 1px solid #e2e8f0;
          background: #f8fafc;
        }
        .tab {
          flex: 1;
          padding: 10px 8px;
          border: none;
          background: transparent;
          cursor: pointer;
          color: #64748b;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          border-bottom: 2px solid transparent;
          transition: all 0.2s;
        }
        .tab:hover {
          color: #334155;
          background: #f1f5f9;
        }
        .tab.active {
          color: #4f46e5;
          border-bottom-color: #4f46e5;
          background: #fff;
        }
        .tab-label {
          font-size: 11px;
          font-weight: 600;
        }
        .panel-content {
          flex: 1;
          overflow-y: auto;
          padding: 20px;
        }
        .field {
          margin-bottom: 20px;
        }
        .field label {
          display: block;
          font-size: 12px;
          font-weight: 600;
          color: #64748b;
          margin-bottom: 8px;
        }
        .field input[type="text"], .field textarea, .field select {
          width: 100%;
          padding: 8px 12px;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          font-size: 13px;
          outline: none;
          transition: all 0.2s;
          background: #fff;
        }
        .field input[type="text"]:focus, .field textarea:focus, .field select:focus {
          border-color: #4f46e5;
          box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.08);
        }
        .field input[type="range"] {
          width: 100%;
          accent-color: #4f46e5;
        }
        .range-value {
          font-size: 12px;
          color: #64748b;
          font-weight: 600;
          display: block;
          margin-top: 4px;
          text-align: right;
        }

        /* Color field with hex input */
        .color-field {
          display: flex;
          gap: 8px;
          align-items: center;
        }
        .color-field input[type="color"] {
          width: 36px;
          height: 36px;
          padding: 2px;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          cursor: pointer;
          flex-shrink: 0;
        }
        .color-hex {
          flex: 1;
        }

        /* Media section grouping */
        .media-section {
          margin-bottom: 8px;
          padding: 12px;
          background: #f8fafc;
          border-radius: 10px;
          border: 1px solid #f1f5f9;
        }
        .media-section-header {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          font-weight: 700;
          color: #334155;
          margin-bottom: 10px;
          text-transform: uppercase;
          letter-spacing: 0.3px;
        }

        .panel-footer {
          padding: 16px 20px;
          border-top: 1px solid #e2e8f0;
        }
        .btn-danger {
          width: 100%;
          padding: 10px;
          background: #fff;
          color: #ef4444;
          border: 1px solid #fee2e2;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          font-size: 13px;
        }
        .btn-danger:hover {
          background: #fef2f2;
          border-color: #fca5a5;
        }
      `}</style>
    </div>
  );
}
