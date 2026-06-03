import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError } from "@/lib/api";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;

  try {
    // 1. Validate Link
    const link = await prisma.guestEditLink.findUnique({
      where: { token },
      include: {
        page: {
          select: {
            tenantId: true,
            websiteId: true,
          },
        },
      },
    });

    if (!link) {
      return apiError("Guest edit link not found", 404);
    }

    if (!link.isActive) {
      return apiError("This guest edit link is inactive", 403);
    }

    if (link.expiresAt && new Date(link.expiresAt) < new Date()) {
      return apiError("This guest edit link has expired", 403);
    }

    // 2. Validate Multipart Form Data
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file) {
      return apiError("No file provided", 400);
    }

    // 3. Size and Type Validation
    const MAX_SIZE = 5 * 1024 * 1024; // 5MB
    if (file.size > MAX_SIZE) {
      return apiError("File size exceeds 5MB limit", 400);
    }

    const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp", "image/svg+xml"];
    if (!ALLOWED_TYPES.includes(file.type)) {
      return apiError("Only image files (JPEG, PNG, GIF, WEBP, SVG) are allowed", 400);
    }

    // 4. Save file to tenant directory
    const tenantId = link.page.tenantId ?? "default";
    const uploadDir = path.join(process.cwd(), "public", "uploads", tenantId);
    await mkdir(uploadDir, { recursive: true });

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const ext = file.name.split(".").pop();
    const filename = `guest-${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const filePath = path.join(uploadDir, filename);
    await writeFile(filePath, buffer);

    const url = `/uploads/${tenantId}/${filename}`;

    // 5. Create media asset record
    const asset = await prisma.mediaAsset.create({
      data: {
        tenantId: link.page.tenantId,
        websiteId: link.page.websiteId,
        name: file.name,
        url,
        type: file.type,
        size: file.size,
        mimeType: file.type,
        provider: "local",
        createdBy: `guest-${token.slice(0, 8)}`,
      },
    });

    return apiSuccess({ url, asset });
  } catch (error: any) {
    console.error("Error uploading guest image:", error);
    return apiError("Internal Server Error", 500);
  }
}
