import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError, getRequestIp } from "@/lib/api";
import { createAuditLog } from "@/lib/audit";
import { z } from "zod";

const schema = z.object({
  status: z.enum(["new", "open", "assigned", "converted", "lost", "closed"]).optional(),
  assignedTo: z.string().nullable().optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
  department: z.string().optional(),
  note: z.string().optional(),
  noteType: z.string().optional(),
});

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);
  const { id } = await params;

  const lead = await prisma.lead.findFirst({
    where: { id, deletedAt: null },
    include: {
      notes: { orderBy: { createdAt: "desc" } },
      website: { select: { name: true } },
      assignedUser: { select: { name: true, email: true } },
      submission: true,
    },
  });
  if (!lead) return apiError("Not found", 404);
  return apiSuccess(lead);
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);
  const { id } = await params;

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError("Validation failed", 400, parsed.error.flatten());

  const old = await prisma.lead.findFirst({ where: { id, deletedAt: null } });
  if (!old) return apiError("Not found", 404);

  const { note, noteType, ...rest } = parsed.data;

  const lead = await prisma.$transaction(async (tx) => {
    const l = await tx.lead.update({
      where: { id },
      data: { ...rest, updatedBy: session.user.id },
    });
    if (note) {
      await tx.leadNote.create({
        data: { leadId: id, note, type: noteType ?? "note", createdBy: session.user.id },
      });
    }
    return l;
  });

  await createAuditLog({
    tenantId: (session.user as any).tenantId, userId: session.user.id,
    action: "updated", module: "crm", entityId: id, entityType: "Lead",
    oldValue: old, newValue: lead, ip: getRequestIp(req),
  });

  return apiSuccess(lead);
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return apiError("Unauthorized", 401);
  const { id } = await params;
  await prisma.lead.update({ where: { id }, data: { deletedAt: new Date() } });
  return apiSuccess({ deleted: true });
}
