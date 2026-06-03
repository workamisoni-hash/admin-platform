"use client";

import React from 'react';
import { useBuilder } from './BuilderContext';
import { IconDeviceDesktop as Monitor, IconDeviceTablet as Tablet, IconDeviceMobile as Smartphone, IconDeviceFloppy as Save, IconEye as Eye, IconArrowBackUp as Undo, IconArrowForwardUp as Redo, IconChevronLeft as ChevronLeft } from '@tabler/icons-react';
import { useRouter } from 'next/navigation';

interface ToolbarProps {
  previewUrl: string;
  pageTitle: string;
}

export default function Toolbar({ previewUrl, pageTitle }: ToolbarProps) {
  const { state, setViewMode, savePage, isSaving } = useBuilder();
  const router = useRouter();

  return (
    <div className="builder-toolbar">
      <div className="toolbar-left">
        <button className="btn-icon" onClick={() => router.back()}>
          <ChevronLeft size={20} />
        </button>
        <div className="divider" />
        <span className="page-title">Editing: {pageTitle}</span>
      </div>

      <div className="toolbar-center">
        <div className="view-mode-switcher">
          <button 
            className={`btn-mode ${state.viewMode === 'desktop' ? 'active' : ''}`}
            onClick={() => setViewMode('desktop')}
          >
            <Monitor size={18} />
          </button>
          <button 
            className={`btn-mode ${state.viewMode === 'tablet' ? 'active' : ''}`}
            onClick={() => setViewMode('tablet')}
          >
            <Tablet size={18} />
          </button>
          <button 
            className={`btn-mode ${state.viewMode === 'mobile' ? 'active' : ''}`}
            onClick={() => setViewMode('mobile')}
          >
            <Smartphone size={18} />
          </button>
        </div>
      </div>

      <div className="toolbar-right">
        <button className="btn-secondary">
          <Undo size={18} />
        </button>
        <button className="btn-secondary">
          <Redo size={18} />
        </button>
        <div className="divider" />
        <a href={previewUrl} target="_blank" rel="noreferrer" className="btn-secondary" style={{ textDecoration: 'none' }}>
          <Eye size={18} />
          <span>Preview</span>
        </a>
        <button className="btn-primary" onClick={savePage} disabled={isSaving}>
          <Save size={18} />
          <span>{isSaving ? 'Saving...' : 'Save'}</span>
        </button>
      </div>

      <style jsx>{`
        .builder-toolbar {
          height: 56px;
          background: #fff;
          border-bottom: 1px solid #e2e8f0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 16px;
          z-index: 100;
          box-shadow: 0 1px 3px rgba(0,0,0,0.05);
        }
        .toolbar-left, .toolbar-right {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .page-title {
          font-weight: 600;
          font-size: 14px;
        }
        .divider {
          width: 1px;
          height: 24px;
          background: #e2e8f0;
          margin: 0 8px;
        }
        .view-mode-switcher {
          display: flex;
          background: #f1f5f9;
          padding: 3px;
          border-radius: 8px;
        }
        .btn-mode {
          padding: 6px 12px;
          border-radius: 6px;
          border: none;
          background: transparent;
          color: #64748b;
          cursor: pointer;
          transition: all 0.2s;
        }
        .btn-mode.active {
          background: #fff;
          color: #2563eb;
          box-shadow: 0 1px 2px rgba(0,0,0,0.1);
        }
        .btn-icon {
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
          background: #fff;
          cursor: pointer;
        }
        .btn-primary {
          background: #2563eb;
          color: #fff;
          border: none;
          padding: 8px 16px;
          border-radius: 8px;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
        }
        .btn-secondary {
          background: #fff;
          color: #475569;
          border: 1px solid #e2e8f0;
          padding: 8px 16px;
          border-radius: 8px;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
        }
      `}</style>
    </div>
  );
}
