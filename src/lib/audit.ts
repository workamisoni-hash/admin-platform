import { prisma } from "@/lib/prisma";

interface AuditParams {
  tenantId?: string;
  userId?: string;
  action: string;
  module: string;
  entityId?: string;
  entityType?: string;
  oldValue?: unknown;
  newValue?: unknown;
  ip?: string;
}

export async function createAuditLog(params: AuditParams) {
  return prisma.auditLog.create({
    data: {
      tenantId: params.tenantId,
      userId: params.userId,
      action: params.action,
      module: params.module,
      entityId: params.entityId,
      entityType: params.entityType,
      oldValue: params.oldValue ? (params.oldValue as any) : undefined,
      newValue: params.newValue ? (params.newValue as any) : undefined,
      ip: params.ip,
    },
  });
}

export async function createActivityLog(params: {
  tenantId?: string;
  userId?: string;
  action: string;
  module?: string;
  entityId?: string;
  entityType?: string;
  ip?: string;
  metadata?: unknown;
}) {
  return prisma.activityLog.create({
    data: {
      tenantId: params.tenantId,
      userId: params.userId,
      action: params.action,
      module: params.module,
      entityId: params.entityId,
      entityType: params.entityType,
      ip: params.ip,
      metadata: params.metadata ? (params.metadata as any) : undefined,
    },
  });
}
