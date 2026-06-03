import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError } from "@/lib/api";
import { z } from "zod";

export async function GET(req: Request) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const tenantId = (session.user as any).tenantId;
  const settings = await prisma.setting.findMany({ where: { tenantId } });
  const map = Object.fromEntries(settings.map((s) => [s.key, s.value]));
  return apiSuccess(map);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);

  const body = await req.json();
  const schema = z.record(z.string(), z.unknown());
  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError("Validation failed", 400);

  const tenantId = (session.user as any).tenantId;

  await prisma.$transaction(
    Object.entries(parsed.data).map(([key, value]) =>
      prisma.setting.upsert({
        where: { tenantId_key: { tenantId: tenantId ?? "", key } },
        update: { value: value as any },
        create: { tenantId, key, value: value as any },
      })
    )
  );

  return apiSuccess({ saved: true });
}
