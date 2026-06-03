import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError } from "@/lib/api";
import { z } from "zod";

const submitSchema = z.object({
  heading: z.string().optional().nullable(),
  subheading: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  image: z.string().optional().nullable(),
  buttonText: z.string().optional().nullable(),
});

export async function GET(
  req: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;

  try {
    const link = await prisma.guestEditLink.findUnique({
      where: { token },
      include: {
        page: {
          select: {
            title: true,
            website: {
              select: {
                name: true,
              },
            },
          },
        },
        section: {
          select: {
            id: true,
            type: true,
            title: true,
            settings: true,
          },
        },
      },
    });

    if (!link) {
      return apiError("Guest edit link not found", 404);
    }

    if (!link.isActive) {
      return apiError("This guest edit link has been deactivated by the administrator", 403);
    }

    if (link.expiresAt && new Date(link.expiresAt) < new Date()) {
      return apiError("This guest edit link has expired", 403);
    }

    // Parse allowed fields
    let allowedFields: string[] = [];
    try {
      allowedFields = JSON.parse(link.allowedFields);
    } catch {
      allowedFields = [];
    }

    // Parse current values
    let settings: any = {};
    try {
      settings = link.section.settings ? JSON.parse(link.section.settings) : {};
    } catch {
      settings = {};
    }

    const currentValues = {
      heading: settings.heading ?? "",
      subheading: settings.subheading ?? "",
      description: settings.description ?? "",
      image: settings.imageUrl ?? "",
      buttonText: settings.buttons?.[0]?.label ?? "",
    };

    return apiSuccess({
      id: link.id,
      token: link.token,
      pageTitle: link.page.title,
      websiteName: link.page.website.name,
      sectionType: link.section.type,
      sectionTitle: link.section.title || link.section.type,
      allowedFields,
      currentValues,
      saveMode: link.saveMode,
      expiresAt: link.expiresAt,
    });
  } catch (error: any) {
    console.error("Error fetching guest link details:", error);
    return apiError("Internal Server Error", 500);
  }
}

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
            id: true,
            tenantId: true,
          },
        },
        section: {
          select: {
            id: true,
            settings: true,
          },
        },
      },
    });

    if (!link) {
      return apiError("Guest edit link not found", 404);
    }

    if (!link.isActive) {
      return apiError("This guest edit link has been deactivated", 403);
    }

    if (link.expiresAt && new Date(link.expiresAt) < new Date()) {
      return apiError("This guest edit link has expired", 403);
    }

    // 2. Validate Body
    const body = await req.json();
    const parsed = submitSchema.safeParse(body);
    if (!parsed.success) {
      return apiError("Validation failed", 400, parsed.error.flatten());
    }

    const data = parsed.data;

    // Parse allowed fields to filter changes
    let allowedFields: string[] = [];
    try {
      allowedFields = JSON.parse(link.allowedFields);
    } catch {
      allowedFields = [];
    }

    const title = allowedFields.includes("heading") ? data.heading : null;
    const subtitle = allowedFields.includes("subheading") ? data.subheading : null;
    const description = allowedFields.includes("description") ? data.description : null;
    const image = allowedFields.includes("image") ? data.image : null;
    const buttonText = allowedFields.includes("buttonText") ? data.buttonText : null;

    if (link.saveMode === "direct") {
      // Apply directly to page settings
      let settings: any = {};
      try {
        settings = link.section.settings ? JSON.parse(link.section.settings) : {};
      } catch {
        settings = {};
      }

      if (title !== null) settings.heading = title;
      if (subtitle !== null) settings.subheading = subtitle;
      if (description !== null) settings.description = description;
      if (image !== null) settings.imageUrl = image;
      if (buttonText !== null) {
        if (!settings.buttons) {
          settings.buttons = [{ label: buttonText, url: "#" }];
        } else if (settings.buttons.length > 0) {
          settings.buttons[0].label = buttonText;
        } else {
          settings.buttons.push({ label: buttonText, url: "#" });
        }
      }

      // Perform updates
      await prisma.$transaction([
        prisma.pageSection.update({
          where: { id: link.section.id },
          data: {
            settings: JSON.stringify(settings),
            updatedAt: new Date(),
          },
        }),
        prisma.sectionContent.create({
          data: {
            guestEditLinkId: link.id,
            pageId: link.pageId,
            sectionId: link.sectionId,
            title,
            subtitle,
            description,
            image,
            buttonText,
            status: "approved",
          },
        }),
        prisma.page.update({
          where: { id: link.pageId },
          data: { updatedAt: new Date() },
        }),
      ]);

      return apiSuccess({ message: "Content updated directly on the website", status: "approved" });
    } else {
      // Save as draft
      const draft = await prisma.sectionContent.create({
        data: {
          guestEditLinkId: link.id,
          pageId: link.pageId,
          sectionId: link.sectionId,
          title,
          subtitle,
          description,
          image,
          buttonText,
          status: "draft",
        },
      });

      return apiSuccess({ message: "Draft submitted successfully. Pending admin approval.", status: "draft", draft });
    }
  } catch (error: any) {
    console.error("Error submitting guest edit content:", error);
    return apiError("Internal Server Error", 500);
  }
}
