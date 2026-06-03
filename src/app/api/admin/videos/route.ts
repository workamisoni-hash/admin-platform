import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError, getPagination, paginatedResponse } from "@/lib/api";
import { z } from "zod";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function GET(req: Request) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const url = new URL(req.url);
  const { page, limit, skip } = getPagination(url.searchParams);
  const websiteId = url.searchParams.get("websiteId");
  const tenantId = (session.user as any).tenantId;

  const where: any = { deletedAt: null };
  if (websiteId) where.websiteId = websiteId;
  else where.tenantId = tenantId;

  const [data, total] = await Promise.all([
    prisma.videoAsset.findMany({ where, skip, take: limit, orderBy: { createdAt: "desc" } }),
    prisma.videoAsset.count({ where }),
  ]);

  return apiSuccess(paginatedResponse(data, total, page, limit));
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const contentType = req.headers.get("content-type") ?? "";

  // Handle embed (YouTube/Vimeo)
  if (contentType.includes("application/json")) {
    const body = await req.json();
    const schema = z.object({
      websiteId: z.string(),
      title: z.string(),
      type: z.enum(["youtube", "vimeo"]),
      url: z.string(),
      thumbnailUrl: z.string().optional(),
      autoplay: z.boolean().optional(),
      muted: z.boolean().optional(),
      loop: z.boolean().optional(),
    });

    const parsed = schema.safeParse(body);
    if (!parsed.success) return apiError("Validation failed", 400, parsed.error.flatten());

    // Build embed URL
    let embedUrl = parsed.data.url;
    if (parsed.data.type === "youtube") {
      const ytId = parsed.data.url.match(/(?:v=|youtu\.be\/)([^&\s]+)/)?.[1];
      if (ytId) {
        const params = new URLSearchParams({
          autoplay: parsed.data.autoplay ? "1" : "0",
          mute: parsed.data.muted ? "1" : "0",
          loop: parsed.data.loop ? "1" : "0",
          playlist: ytId,
        });
        embedUrl = `https://www.youtube.com/embed/${ytId}?${params}`;
      }
    } else if (parsed.data.type === "vimeo") {
      const vimeoId = parsed.data.url.match(/vimeo\.com\/(\d+)/)?.[1];
      if (vimeoId) {
        const params = new URLSearchParams({
          autoplay: parsed.data.autoplay ? "1" : "0",
          muted: parsed.data.muted ? "1" : "0",
          loop: parsed.data.loop ? "1" : "0",
        });
        embedUrl = `https://player.vimeo.com/video/${vimeoId}?${params}`;
      }
    }

    const video = await prisma.videoAsset.create({
      data: {
        ...parsed.data,
        embedUrl,
        tenantId: (session.user as any).tenantId,
        createdBy: session.user.id,
      },
    });

    return apiSuccess(video, 201);
  }

  // Handle file upload
  const formData = await req.formData();
  const file = formData.get("file") as File;
  const websiteId = formData.get("websiteId") as string;
  const title = formData.get("title") as string;
  const autoplay = formData.get("autoplay") === "true";
  const muted = formData.get("muted") !== "false";
  const loop = formData.get("loop") === "true";

  if (!file || !websiteId) return apiError("file and websiteId required", 400);

  const tenantId = (session.user as any).tenantId;
  const uploadDir = path.join(process.cwd(), "public", "uploads", tenantId ?? "default", "videos");
  await mkdir(uploadDir, { recursive: true });

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const ext = file.name.split(".").pop();
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  await writeFile(path.join(uploadDir, filename), buffer);

  const url = `/uploads/${tenantId ?? "default"}/videos/${filename}`;

  const video = await prisma.videoAsset.create({
    data: {
      websiteId,
      tenantId,
      title: title || file.name,
      type: "upload",
      url,
      autoplay,
      muted,
      loop,
      size: file.size,
      mimeType: file.type,
      createdBy: session.user.id,
    },
  });

  return apiSuccess(video, 201);
}
