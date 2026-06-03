"use client";

import React from 'react';
import { useBuilder } from './BuilderContext';
import Sidebar from './Sidebar';
import Canvas from './Canvas';
import SettingsPanel from './SettingsPanel';
import Toolbar from './Toolbar';

interface BuilderEditorProps {
  previewUrl: string;
  pageTitle: string;
}

export default function BuilderEditor({ previewUrl, pageTitle }: BuilderEditorProps) {
  const { state } = useBuilder();

  return (
    <div className="builder-root">
      <Toolbar previewUrl={previewUrl} pageTitle={pageTitle} />
      <div className="builder-main">
        <Sidebar />
        <Canvas />
        <SettingsPanel />
      </div>

      <style jsx>{`
        .builder-root {
          display: flex;
          flex-direction: column;
          height: 100vh;
          background: #f4f6fa;
          overflow: hidden;
          color: #1d273b;
          font-family: 'Inter', sans-serif;
        }
        .builder-main {
          display: flex;
          flex: 1;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
}
