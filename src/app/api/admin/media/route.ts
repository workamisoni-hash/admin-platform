import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError, getPagination, paginatedResponse } from "@/lib/api";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function GET(req: Request) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const url = new URL(req.url);
  const { page, limit, skip } = getPagination(url.searchParams);
  const websiteId = url.searchParams.get("websiteId");
  const folder = url.searchParams.get("folder");
  const tenantId = (session.user as any).tenantId;

  const where: any = { tenantId, deletedAt: null };
  if (websiteId) where.websiteId = websiteId;
  if (folder) where.folder = folder;

  const [data, total] = await Promise.all([
    prisma.mediaAsset.findMany({ where, skip, take: limit, orderBy: { createdAt: "desc" } }),
    prisma.mediaAsset.count({ where }),
  ]);

  return apiSuccess(paginatedResponse(data, total, page, limit));
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const formData = await req.formData();
  const files = formData.getAll("files") as File[];
  const websiteId = formData.get("websiteId") as string | null;
  const folder = formData.get("folder") as string | null;
  const tenantId = (session.user as any).tenantId;

  if (!files.length) return apiError("No files provided", 400);

  const uploadDir = path.join(process.cwd(), "public", "uploads", tenantId ?? "default");
  await mkdir(uploadDir, { recursive: true });

  const saved = [];
  for (const file of files) {
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const ext = file.name.split(".").pop();
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const filePath = path.join(uploadDir, filename);
    await writeFile(filePath, buffer);

    const url = `/uploads/${tenantId ?? "default"}/${filename}`;
    const asset = await prisma.mediaAsset.create({
      data: {
        tenantId,
        websiteId: websiteId || null,
        folder: folder || null,
        name: file.name,
        url,
        type: file.type,
        size: file.size,
        mimeType: file.type,
        provider: "local",
        createdBy: session.user.id,
      },
    });
    saved.push(asset);
  }

  return apiSuccess(saved, 201);
}
