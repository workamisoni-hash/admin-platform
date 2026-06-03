import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError } from "@/lib/api";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ submissionId: string }> }
) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const { submissionId } = await params;
  const tenantId = (session.user as any).tenantId;

  try {
    // Fetch submission and verify ownership
    const submission = await prisma.sectionContent.findUnique({
      where: { id: submissionId },
      include: {
        guestLink: {
          include: {
            page: {
              select: {
                tenantId: true,
              },
            },
          },
        },
      },
    });

    if (!submission || submission.guestLink.page.tenantId !== tenantId) {
      return apiError("Submission not found or access denied", 404);
    }

    // Delete submission
    await prisma.sectionContent.delete({
      where: { id: submissionId },
    });

    return apiSuccess({ message: "Submission rejected and deleted successfully" });
  } catch (error: any) {
    console.error("Error rejecting submission:", error);
    return apiError("Internal Server Error", 500);
  }
}
