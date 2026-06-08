import { prisma } from '../../database/prisma';
import { randomUUID } from 'crypto';
import { Platform, AccountLink } from '@prisma/client';

export class VerificationService {
  public async initiateLink(userId: string, platform: string, externalName: string): Promise<AccountLink> {
    const simulatedExternalId = randomUUID();

    const accountLink = await prisma.accountLink.create({
      data: {
        userId,
        platform: platform as Platform,
        externalId: simulatedExternalId,
        isVerified: false,
      },
    });

    return accountLink;
  }
}
