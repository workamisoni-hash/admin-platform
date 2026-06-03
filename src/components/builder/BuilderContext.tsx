"use client";

import React, { createContext, useContext, useState, useCallback, useTransition } from 'react';
import { BuilderSection, BuilderElement, BuilderState } from '@/types/builder';
import { v4 as uuidv4 } from 'uuid';

interface BuilderContextType {
  state: BuilderState;
  selectElement: (id: string | null) => void;
  updateSection: (sectionId: string, updates: Partial<BuilderSection>) => void;
  updateComponent: (componentId: string, updates: Partial<BuilderElement>) => void;
  addSection: (type: string, index?: number) => void;
  removeSection: (sectionId: string) => void;
  addComponent: (sectionId: string, type: string, parentId?: string) => void;
  removeComponent: (componentId: string) => void;
  moveSection: (activeId: string, overId: string) => void;
  setViewMode: (mode: 'desktop' | 'tablet' | 'mobile') => void;
  savePage: () => Promise<void>;
  isSaving: boolean;
}

const BuilderContext = createContext<BuilderContextType | null>(null);

export function BuilderProvider({ children, initialData, pageId }: { children: React.ReactNode, initialData: BuilderSection[], pageId: string }) {
  const [state, setState] = useState<BuilderState>({
    pageId,
    sections: initialData,
    selectedElementId: null,
    history: [initialData],
    historyIndex: 0,
    viewMode: 'desktop',
  });
  const [isSaving, startSaving] = useTransition();

  const selectElement = (id: string | null) => {
    setState(prev => ({ ...prev, selectedElementId: id }));
  };

  const addSection = (type: string, index?: number) => {
    const newSection: BuilderSection = {
      id: uuidv4(),
      type,
      order: index ?? state.sections.length,
      visible: true,
      settings: {},
      styles: {},
      components: [],
    };
    setState(prev => {
      const newSections = [...prev.sections];
      if (typeof index === 'number') {
        newSections.splice(index, 0, newSection);
      } else {
        newSections.push(newSection);
      }
      return { ...prev, sections: newSections };
    });
  };

  const removeSection = (sectionId: string) => {
    setState(prev => ({
      ...prev,
      sections: prev.sections.filter(s => s.id !== sectionId),
      selectedElementId: prev.selectedElementId === sectionId ? null : prev.selectedElementId,
    }));
  };

  const updateSection = (sectionId: string, updates: Partial<BuilderSection>) => {
    setState(prev => ({
      ...prev,
      sections: prev.sections.map(s => s.id === sectionId ? { ...s, ...updates } : s),
    }));
  };

  const addComponent = (sectionId: string, type: string, parentId?: string) => {
    const newComp: BuilderElement = {
      id: uuidv4(),
      type,
      parentId,
      order: 0,
      content: getDefaultContent(type),
      settings: {},
      styles: {},
    };

    setState(prev => ({
      ...prev,
      sections: prev.sections.map(s => {
        if (s.id !== sectionId) return s;
        // Logic to add to tree... for simplicity let's handle flat first or recursive
        return { ...s, components: [...(s.components || []), newComp] };
      })
    }));
  };

  const updateComponent = (componentId: string, updates: Partial<BuilderElement>) => {
    setState(prev => ({
      ...prev,
      sections: prev.sections.map(s => ({
        ...s,
        components: (s.components || []).map(c => c.id === componentId ? { ...c, ...updates } : c)
      }))
    }));
  };

  const removeComponent = (componentId: string) => {
    setState(prev => ({
      ...prev,
      sections: prev.sections.map(s => ({
        ...s,
        components: (s.components || []).filter(c => c.id !== componentId)
      })),
      selectedElementId: prev.selectedElementId === componentId ? null : prev.selectedElementId,
    }));
  };

  const moveSection = (activeId: string, overId: string) => {
    setState(prev => {
      const oldIndex = prev.sections.findIndex(s => s.id === activeId);
      const newIndex = prev.sections.findIndex(s => s.id === overId);
      const newSections = [...prev.sections];
      const [moved] = newSections.splice(oldIndex, 1);
      newSections.splice(newIndex, 0, moved);
      return { ...prev, sections: newSections };
    });
  };

  const setViewMode = (mode: 'desktop' | 'tablet' | 'mobile') => {
    setState(prev => ({ ...prev, viewMode: mode }));
  };

  const savePage = async () => {
    startSaving(async () => {
      try {
        await fetch(`/api/admin/builder/${pageId}`, {
          method: 'POST',
          body: JSON.stringify({ sections: state.sections }),
        });
      } catch (err) {
        console.error("Failed to save", err);
      }
    });
  };

  return (
    <BuilderContext.Provider value={{
      state, selectElement, updateSection, updateComponent,
      addSection, removeSection, addComponent, removeComponent,
      moveSection, setViewMode, savePage, isSaving
    }}>
      {children}
    </BuilderContext.Provider>
  );
}

export const useBuilder = () => {
  const context = useContext(BuilderContext);
  if (!context) throw new Error("useBuilder must be used within BuilderProvider");
  return context;
};

function getDefaultContent(type: string) {
  switch (type) {
    case 'heading': return { text: 'New Heading' };
    case 'text': return { text: 'Type something here...' };
    case 'button': return { label: 'Click Me', url: '#' };
    case 'image': return { url: 'https://via.placeholder.com/800x400' };
    default: return {};
  }
}
