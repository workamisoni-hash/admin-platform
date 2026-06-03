import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { BuilderSection } from '@/types/builder';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pageId: string }> }
) {
  const { pageId } = await params;

  try {
    const page = await prisma.page.findUnique({
      where: { id: pageId },
      include: {
        sections: {
          orderBy: { order: 'asc' },
          include: {
            components: {
              orderBy: { order: 'asc' },
              include: {
                children: true
              }
            }
          }
        }
      }
    });

    if (!page) {
      return NextResponse.json({ error: 'Page not found' }, { status: 404 });
    }

    const parseJson = (val: any) => {
      if (typeof val === 'string') {
        try { return JSON.parse(val); } catch (e) { return {}; }
      }
      return val || {};
    };

    // Convert DB sections to BuilderSection format
    const builderSections: BuilderSection[] = page.sections.map(s => ({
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

    return NextResponse.json({ sections: builderSections });
  } catch (error) {
    console.error('Error fetching page builder data:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ pageId: string }> }
) {
  const { pageId } = await params;
  const { sections }: { sections: BuilderSection[] } = await request.json();

  try {
    // Transactional update: Delete old sections and create new ones
    // In a real enterprise app, we might want to update existing instead of full replace
    // but for a builder, replace is often simpler for polymorphic structures.
    
    await prisma.$transaction(async (tx) => {
      // 1. Delete all existing sections and components
      await tx.pageSection.deleteMany({
        where: { pageId }
      });

      // 2. Create new sections and components
      for (let i = 0; i < sections.length; i++) {
        const s = sections[i];
        await tx.pageSection.create({
          data: {
            pageId,
            type: s.type,
            order: i,
            visible: s.visible,
            settings: JSON.stringify(s.settings || {}),
            styles: JSON.stringify(s.styles || {}),
            components: {
              create: (s.components ?? []).map((c: any, j: number) => ({
                type: c.type,
                order: j,
                settings: JSON.stringify(c.settings || {}),
                content: JSON.stringify(c.content || {}),
                styles: JSON.stringify(c.styles || {}),
                visible: c.visible !== false,
              }))
            }
          }
        });
      }

      // 3. Update page updatedAt
      await tx.page.update({
        where: { id: pageId },
        data: { updatedAt: new Date() }
      });
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error saving page builder data:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
