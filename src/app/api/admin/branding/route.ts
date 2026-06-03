import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError, getRequestIp } from "@/lib/api";
import { createAuditLog } from "@/lib/audit";
import { z } from "zod";

const schema = z.object({
  websiteId: z.string(),
  logoUrl: z.string().nullable().optional(),
  logoAlt: z.string().nullable().optional(),
  faviconUrl: z.string().nullable().optional(),
  darkLogoUrl: z.string().nullable().optional(),
  primaryColor: z.string().optional(),
  secondaryColor: z.string().optional(),
  accentColor: z.string().optional(),
  fontHeading: z.string().optional(),
  fontBody: z.string().optional(),
  headerBg: z.string().nullable().optional(),
  footerBg: z.string().nullable().optional(),
  footerText: z.string().nullable().optional(),
  footerCopyright: z.string().nullable().optional(),
  socialLinks: z.any().optional(),
  customCss: z.string().nullable().optional(),
  customJs: z.string().nullable().optional(),
});

export async function GET(req: Request) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const url = new URL(req.url);
  const websiteId = url.searchParams.get("websiteId");
  if (!websiteId) return apiError("websiteId required", 400);

  const branding = await prisma.websiteBranding.findUnique({ where: { websiteId } });
  return apiSuccess(branding);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError("Validation failed", 400, parsed.error.flatten());

  const { websiteId, ...data } = parsed.data;

  const branding = await prisma.websiteBranding.upsert({
    where: { websiteId },
    update: data,
    create: { websiteId, ...data },
  });

  // Also update website logo/favicon fields for quick access
  await prisma.website.update({
    where: { id: websiteId },
    data: {
      logo: data.logoUrl ?? undefined,
      favicon: data.faviconUrl ?? undefined,
    },
  });

  await createAuditLog({
    tenantId: (session.user as any).tenantId,
    userId: session.user.id,
    action: "updated",
    module: "branding",
    entityId: websiteId,
    entityType: "WebsiteBranding",
    newValue: branding,
    ip: getRequestIp(req),
  });

  return apiSuccess(branding);
}
