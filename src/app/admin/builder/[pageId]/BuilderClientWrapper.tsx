"use client";

import React, { useState, useEffect } from 'react';
import { BuilderProvider } from '@/components/builder/BuilderContext';
import BuilderEditor from '@/components/builder/BuilderEditor';
import { BuilderSection } from '@/types/builder';

interface BuilderClientWrapperProps {
  initialData: BuilderSection[];
  pageId: string;
  previewUrl: string;
  pageTitle: string;
}

export default function BuilderClientWrapper({
  initialData,
  pageId,
  previewUrl,
  pageTitle,
}: BuilderClientWrapperProps) {
  // Defer DnD rendering until after hydration to prevent
  // DndDescribedBy ID mismatches between server and client
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", background: "#0f172a" }}>
        <div className="spinner-border text-primary" />
      </div>
    );
  }

  return (
    <BuilderProvider initialData={initialData} pageId={pageId}>
      <BuilderEditor previewUrl={previewUrl} pageTitle={pageTitle} />
    </BuilderProvider>
  );
}
