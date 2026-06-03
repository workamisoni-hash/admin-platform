import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError } from "@/lib/api";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const { id } = await params;
  const tenantId = (session.user as any).tenantId;

  try {
    // Verify ownership of the guest link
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

    const submissions = await prisma.sectionContent.findMany({
      where: {
        guestEditLinkId: id,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return apiSuccess(submissions);
  } catch (error: any) {
    console.error("Error fetching guest submissions:", error);
    return apiError("Internal Server Error", 500);
  }
}
