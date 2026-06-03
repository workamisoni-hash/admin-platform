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
    // 1. Fetch submission and verify ownership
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

    if (submission.status === "approved") {
      return apiError("Submission is already approved", 400);
    }

    // 2. Fetch the corresponding page section
    const pageSection = await prisma.pageSection.findUnique({
      where: { id: submission.sectionId },
    });

    if (!pageSection) {
      return apiError("The target page section no longer exists", 404);
    }

    // 3. Update the page section's settings
    let settings: any = {};
    try {
      settings = pageSection.settings ? JSON.parse(pageSection.settings) : {};
    } catch (e) {
      settings = {};
    }

    // Parse allowed fields from guest link to ensure we only apply allowed changes
    let allowedFields: string[] = [];
    try {
      allowedFields = JSON.parse(submission.guestLink.allowedFields);
    } catch {
      allowedFields = [];
    }

    if (allowedFields.includes("heading") && submission.title !== null) {
      settings.heading = submission.title;
    }
    if (allowedFields.includes("subheading") && submission.subtitle !== null) {
      settings.subheading = submission.subtitle;
    }
    if (allowedFields.includes("description") && submission.description !== null) {
      settings.description = submission.description;
    }
    if (allowedFields.includes("image") && submission.image !== null) {
      settings.imageUrl = submission.image;
    }
    if (allowedFields.includes("buttonText") && submission.buttonText !== null) {
      if (!settings.buttons) {
        settings.buttons = [{ label: submission.buttonText, url: "#" }];
      } else if (settings.buttons.length > 0) {
        settings.buttons[0].label = submission.buttonText;
      } else {
        settings.buttons.push({ label: submission.buttonText, url: "#" });
      }
    }

    // 4. Perform updates in a transaction
    await prisma.$transaction([
      prisma.pageSection.update({
        where: { id: pageSection.id },
        data: {
          settings: JSON.stringify(settings),
          updatedAt: new Date(),
        },
      }),
      prisma.sectionContent.update({
        where: { id: submissionId },
        data: {
          status: "approved",
          updatedAt: new Date(),
        },
      }),
      prisma.page.update({
        where: { id: pageSection.pageId },
        data: {
          updatedAt: new Date(),
        },
      }),
    ]);

    return apiSuccess({ message: "Submission approved and applied successfully" });
  } catch (error: any) {
    console.error("Error approving submission:", error);
    return apiError("Internal Server Error", 500);
  }
}
