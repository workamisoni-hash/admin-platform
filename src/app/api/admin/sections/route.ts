import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError } from "@/lib/api";
import { z } from "zod";

const sectionSchema = z.object({
  pageId: z.string(),
  type: z.string(),
  title: z.string().optional(),
  order: z.number().optional(),
  visible: z.boolean().optional(),
  content: z.object({
    // Text content
    heading: z.string().optional(),
    subheading: z.string().optional(),
    description: z.string().optional(),
    richText: z.string().optional(),
    // Media
    imageUrl: z.string().optional(),
    imageAlt: z.string().optional(),
    backgroundImage: z.string().optional(),
    backgroundOverlay: z.string().optional(),
    // Video
    videoId: z.string().optional(),
    videoUrl: z.string().optional(),
    videoType: z.string().optional(), // upload | youtube | vimeo
    videoAutoplay: z.boolean().optional(),
    videoMuted: z.boolean().optional(),
    videoLoop: z.boolean().optional(),
    videoThumbnail: z.string().optional(),
    // Buttons
    buttons: z.array(z.object({
      label: z.string(),
      url: z.string(),
      style: z.string().optional(), // primary | secondary | outline | ghost
      target: z.string().optional(),
      icon: z.string().optional(),
    })).optional(),
    // Layout
    layout: z.string().optional(), // centered | left | right | split | grid
    columns: z.number().optional(),
    paddingTop: z.string().optional(),
    paddingBottom: z.string().optional(),
    bgColor: z.string().optional(),
    textColor: z.string().optional(),
    // Cards / Items
    items: z.array(z.object({
      id: z.string().optional(),
      title: z.string().optional(),
      subtitle: z.string().optional(),
      description: z.string().optional(),
      imageUrl: z.string().optional(),
      icon: z.string().optional(),
      url: z.string().optional(),
      badge: z.string().optional(),
      value: z.string().optional(), // for stats/counters
    })).optional(),
    // Gallery
    gallery: z.array(z.object({
      url: z.string(),
      alt: z.string().optional(),
      caption: z.string().optional(),
    })).optional(),
    // Form
    formId: z.string().optional(),
    // Custom HTML
    html: z.string().optional(),
    // FAQ
    faqs: z.array(z.object({
      question: z.string(),
      answer: z.string(),
    })).optional(),
    // Testimonials
    testimonials: z.array(z.object({
      name: z.string(),
      role: z.string().optional(),
      company: z.string().optional(),
      avatar: z.string().optional(),
      quote: z.string(),
      rating: z.number().optional(),
    })).optional(),
    // Team
    team: z.array(z.object({
      name: z.string(),
      role: z.string().optional(),
      bio: z.string().optional(),
      imageUrl: z.string().optional(),
      socialLinks: z.any().optional(),
    })).optional(),
    // Timeline
    timeline: z.array(z.object({
      year: z.string().optional(),
      title: z.string(),
      description: z.string().optional(),
      icon: z.string().optional(),
    })).optional(),
    // Stats
    stats: z.array(z.object({
      value: z.string(),
      label: z.string(),
      prefix: z.string().optional(),
      suffix: z.string().optional(),
      icon: z.string().optional(),
    })).optional(),
  }).optional(),
});

export async function GET(req: Request) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const url = new URL(req.url);
  const pageId = url.searchParams.get("pageId");
  if (!pageId) return apiError("pageId required", 400);

  const sections = await prisma.pageSection.findMany({
    where: { pageId },
    orderBy: { order: "asc" },
  });

  return apiSuccess(sections);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const body = await req.json();
  const parsed = sectionSchema.safeParse(body);
  if (!parsed.success) return apiError("Validation failed", 400, parsed.error.flatten());

  // Get current max order
  const maxOrder = await prisma.pageSection.aggregate({
    where: { pageId: parsed.data.pageId },
    _max: { order: true },
  });

  const section = await prisma.pageSection.create({
    data: {
      pageId: parsed.data.pageId,
      type: parsed.data.type,
      title: parsed.data.title,
      settings: JSON.stringify(parsed.data.content ?? {}),
      order: parsed.data.order ?? (maxOrder._max.order ?? -1) + 1,
      visible: parsed.data.visible ?? true,
      createdBy: session.user.id,
    },
  });

  return apiSuccess(section, 201);
}

export async function PUT(req: Request) {
  // Bulk reorder sections
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const body = await req.json();
  const schema = z.object({
    pageId: z.string(),
    order: z.array(z.object({ id: z.string(), order: z.number() })),
  });

  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError("Validation failed", 400);

  await prisma.$transaction(
    parsed.data.order.map((item) =>
      prisma.pageSection.update({
        where: { id: item.id },
        data: { order: item.order },
      })
    )
  );

  return apiSuccess({ reordered: true });
}
