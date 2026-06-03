import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError } from "@/lib/api";
import { z } from "zod";

const updateSchema = z.object({
  allowedFields: z.array(z.string()).optional(),
  expiresAt: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
  saveMode: z.enum(["draft", "direct"]).optional(),
});

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const { id } = await params;
  const tenantId = (session.user as any).tenantId;

  try {
    // Verify ownership
    const link = await prisma.guestEditLink.findFirst({
      where: {
        id,
        page: {
          tenantId,
        },
      },
    });

    if (!link) {
      return apiError("Guest Edit Link not found or access denied", 404);
    }

    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return apiError("Validation failed", 400, parsed.error.flatten());
    }

    const updateData: any = {};
    if (parsed.data.allowedFields !== undefined) {
      updateData.allowedFields = JSON.stringify(parsed.data.allowedFields);
    }
    if (parsed.data.expiresAt !== undefined) {
      updateData.expiresAt = parsed.data.expiresAt ? new Date(parsed.data.expiresAt) : null;
    }
    if (parsed.data.isActive !== undefined) {
      updateData.isActive = parsed.data.isActive;
    }
    if (parsed.data.saveMode !== undefined) {
      updateData.saveMode = parsed.data.saveMode;
    }

    const updated = await prisma.guestEditLink.update({
      where: { id },
      data: updateData,
    });

    return apiSuccess(updated);
  } catch (error: any) {
    console.error("Error updating guest edit link:", error);
    return apiError("Internal Server Error", 500);
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const { id } = await params;
  const tenantId = (session.user as any).tenantId;

  try {
    // Verify ownership
    const link = await prisma.guestEditLink.findFirst({
      where: {
        id,
        page: {
          tenantId,
        },
      },
    });

    if (!link) {
      return apiError("Guest Edit Link not found or access denied", 404);
    }

    await prisma.guestEditLink.delete({
      where: { id },
    });

    return apiSuccess({ message: "Guest Edit Link deleted successfully" });
  } catch (error: any) {
    console.error("Error deleting guest edit link:", error);
    return apiError("Internal Server Error", 500);
  }
}
