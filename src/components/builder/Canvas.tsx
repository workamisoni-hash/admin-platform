"use client";

import React from 'react';
import { useBuilder } from './BuilderContext';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import SortableSectionWrapper from './SortableSectionWrapper';
import { HeroSection, AboutSection, ServicesSection, TestimonialsSection, ContactFormSection } from '@/components/sections/SectionRenderers';

export default function Canvas() {
  const { state, moveSection, selectElement } = useBuilder();
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (active.id !== over.id) {
      moveSection(active.id, over.id);
    }
  };

  const renderSection = (section: any) => {
    const props = { content: section.settings, websiteId: 'preview' };
    switch (section.type) {
      case 'hero': return <HeroSection {...props} />;
      case 'about': return <AboutSection {...props} />;
      case 'services': return <ServicesSection {...props} />;
      case 'testimonials': return <TestimonialsSection {...props} />;
      case 'contact': return <ContactFormSection {...props} websiteId="preview" />;
      default: return <div className="p-5 border text-center">Unknown Section: {section.type}</div>;
    }
  };

  return (
    <div className={`builder-canvas-wrapper view-${state.viewMode}`}>
      <div className="builder-canvas">
        <DndContext 
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext 
            items={state.sections.map(s => s.id)}
            strategy={verticalListSortingStrategy}
          >
            {state.sections.length === 0 ? (
              <div className="empty-canvas">
                <div className="empty-box">
                  <h3>Your canvas is empty</h3>
                  <p>Drag or click a section from the left sidebar to start building.</p>
                </div>
              </div>
            ) : (
              state.sections.map((section) => (
                <SortableSectionWrapper key={section.id} id={section.id}>
                  <div 
                    className={`canvas-section ${state.selectedElementId === section.id ? 'selected' : ''}`}
                    onClick={(e) => { e.stopPropagation(); selectElement(section.id); }}
                  >
                    {renderSection(section)}
                    <div className="section-overlay" />
                  </div>
                </SortableSectionWrapper>
              ))
            )}
          </SortableContext>
        </DndContext>
      </div>

      <style jsx>{`
        .builder-canvas-wrapper {
          flex: 1;
          overflow-y: auto;
          padding: 40px;
          display: flex;
          justify-content: center;
          transition: all 0.3s ease;
        }
        .builder-canvas {
          background: #fff;
          width: 100%;
          min-height: 100%;
          box-shadow: 0 10px 25px rgba(0,0,0,0.05);
          border-radius: 4px;
          transition: all 0.3s ease;
        }
        .view-tablet .builder-canvas {
          max-width: 768px;
        }
        .view-mobile .builder-canvas {
          max-width: 375px;
        }
        .empty-canvas {
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 400px;
        }
        .empty-box {
          text-align: center;
          padding: 40px;
          border: 2px dashed #e2e8f0;
          border-radius: 12px;
          color: #94a3b8;
        }
        .canvas-section {
          position: relative;
          cursor: pointer;
        }
        .canvas-section.selected {
          outline: 2px solid #2563eb;
          outline-offset: -2px;
        }
        .section-overlay {
          position: absolute;
          inset: 0;
          z-index: 5;
          pointer-events: none;
          border: 1px solid transparent;
        }
        .canvas-section:hover .section-overlay {
          border-color: rgba(37, 99, 235, 0.3);
        }
      `}</style>
    </div>
  );
}
