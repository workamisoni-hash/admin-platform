import React from 'react';
import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { BuilderSection } from '@/types/builder';
import BuilderClientWrapper from './BuilderClientWrapper';

export default async function BuilderPage({ params }: { params: Promise<{ pageId: string }> }) {
  const { pageId } = await params;

  const page = await prisma.page.findUnique({
    where: { id: pageId },
    include: {
      website: true,
      sections: {
        orderBy: { order: 'asc' },
        include: {
          components: {
            orderBy: { order: 'asc' }
          }
        }
      }
    }
  });

  if (!page) {
    notFound();
  }

  const parseJson = (val: any) => {
    if (typeof val === 'string') {
      try { return JSON.parse(val); } catch (e) { return {}; }
    }
    return val || {};
  };

  // Map DB data to Builder format
  const initialData: BuilderSection[] = page.sections.map(s => ({
    id: s.id,
    type: s.type,
    order: s.order,
    visible: s.visible,
    settings: parseJson(s.settings),
    styles: parseJson(s.styles),
    components: (s.components || []).map((c: any) => ({
      ...c,
      settings: parseJson(c.settings),
      styles: parseJson(c.styles),
      content: parseJson(c.content),
    })),
  }));

  const previewUrl = page.website ? `/site/${page.website.slug}/${page.slug}` : '#';

  return (
    <BuilderClientWrapper
      initialData={initialData}
      pageId={pageId}
      previewUrl={previewUrl}
      pageTitle={page.title}
    />
  );
}
