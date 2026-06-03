import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError, getPagination, paginatedResponse } from "@/lib/api";
import { z } from "zod";
import { v4 as uuidv4 } from "uuid";

const createSchema = z.object({
  pageId: z.string().min(1),
  sectionId: z.string().min(1),
  allowedFields: z.array(z.string()),
  expiresAt: z.string().nullable().optional(),
  saveMode: z.enum(["draft", "direct"]).default("draft"),
});

export async function GET(req: Request) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const url = new URL(req.url);
  const { page, limit, skip } = getPagination(url.searchParams);
  const tenantId = (session.user as any).tenantId;

  const where: any = {
    page: {
      tenantId: tenantId,
    },
  };

  const [data, total] = await Promise.all([
    prisma.guestEditLink.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        page: {
          select: {
            title: true,
            slug: true,
            website: {
              select: {
                name: true,
              },
            },
          },
        },
        section: {
          select: {
            type: true,
            title: true,
          },
        },
        submissions: {
          orderBy: { createdAt: "desc" },
          take: 5,
        },
      },
    }),
    prisma.guestEditLink.count({ where }),
  ]);

  // Transform allowedFields from string (if JSON string) back to array if needed
  const formattedData = data.map((link) => {
    let allowed: string[] = [];
    try {
      allowed = JSON.parse(link.allowedFields);
    } catch {
      allowed = link.allowedFields ? link.allowedFields.split(",") : [];
    }
    return {
      ...link,
      allowedFields: allowed,
    };
  });

  return apiSuccess(paginatedResponse(formattedData, total, page, limit));
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  try {
    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return apiError("Validation failed", 400, parsed.error.flatten());
    }

    const { pageId, sectionId, allowedFields, expiresAt, saveMode } = parsed.data;

    // Verify page and section belong to the tenant
    const tenantId = (session.user as any).tenantId;
    const page = await prisma.page.findFirst({
      where: {
        id: pageId,
        tenantId,
        deletedAt: null,
      },
    });

    if (!page) {
      return apiError("Page not found or access denied", 404);
    }

    const section = await prisma.pageSection.findFirst({
      where: {
        id: sectionId,
        pageId,
      },
    });

    if (!section) {
      return apiError("Section not found on this page", 404);
    }

    const token = uuidv4();

    const guestLink = await prisma.guestEditLink.create({
      data: {
        pageId,
        sectionId,
        token,
        allowedFields: JSON.stringify(allowedFields),
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        saveMode,
        isActive: true,
      },
    });

    return apiSuccess(guestLink, 201);
  } catch (error: any) {
    console.error("Error creating guest edit link:", error);
    return apiError("Internal Server Error", 500);
  }
}
