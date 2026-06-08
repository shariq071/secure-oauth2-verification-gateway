import { prisma } from '../../database/prisma';

export class AuditService {
  public static async logAction(
    userId: string | null,
    action: string,
    ipAddress: string,
    userAgent: string,
    details?: any
  ): Promise<void> {
    try {
      await prisma.auditLog.create({
        data: {
          userId,
          action,
          ipAddress,
          userAgent,
          details: details ? details : undefined,
        },
      });
    } catch (error) {
      console.error('Failed to write audit log:', error);
    }
  }
}
