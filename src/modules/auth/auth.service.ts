import { generateRandomHexString } from '../../core/utils/crypto';
import { environment } from '../../config/environment';
import axios from 'axios';
import { UnauthorizedError } from '../../core/errors/unauthorized-error';
import { prisma } from '../../database/prisma';
import { User } from '@prisma/client';
import { AuditService } from '../audit/audit.service';

export class AuthService {
  private verificationMap = new Map<string, number>();

  public generateOAuthState(): string {
    const state = generateRandomHexString(32);
    const expiresAt = Date.now() + 10 * 60 * 1000;
    
    this.verificationMap.set(state, expiresAt);
    
    return state;
  }

  public getDiscordAuthUrl(state: string): string {
    const params = new URLSearchParams({
      client_id: environment.discordClientId || '',
      redirect_uri: environment.discordRedirectUri || '',
      response_type: 'code',
      scope: 'identify email',
      state,
    });

    return `https://discord.com/api/oauth2/authorize?${params.toString()}`;
  }

  public async handleCallback(code: string, state: string, ipAddress: string, userAgent: string): Promise<User> {
    const expiresAt = this.verificationMap.get(state);

    if (!expiresAt || Date.now() > expiresAt) {
      this.verificationMap.delete(state);
      throw new UnauthorizedError('Invalid or expired OAuth state');
    }

    this.verificationMap.delete(state);

    const tokenData = await this.exchangeCodeWithDiscord(code);

    let userResponse;
    try {
      userResponse = await axios.get('https://discord.com/api/v10/users/@me', {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
        },
      });
    } catch (error) {
      throw new UnauthorizedError('Failed to fetch user profile from Discord');
    }

    const profile = userResponse.data;

    const user = await prisma.$transaction(async (tx) => {
      const existingIdentity = await tx.discordIdentity.findUnique({
        where: { discordId: profile.id },
        include: { user: true },
      });

      if (!existingIdentity) {
        return tx.user.create({
          data: {
            email: profile.email || null,
            discordIdentity: {
              create: {
                discordId: profile.id,
                username: profile.username,
                accessToken: tokenData.access_token,
                refreshToken: tokenData.refresh_token,
              },
            },
          },
        });
      }

      await tx.discordIdentity.update({
        where: { discordId: profile.id },
        data: {
          username: profile.username,
          accessToken: tokenData.access_token,
          refreshToken: tokenData.refresh_token,
        },
      });

      return existingIdentity.user;
    });

    await AuditService.logAction(user.id, 'USER_LOGIN', ipAddress, userAgent, {
      discordId: profile.id,
      username: profile.username,
    });

    return user;
  }

  private async exchangeCodeWithDiscord(code: string): Promise<any> {
    try {
      const response = await axios.post(
        'https://discord.com/api/v10/oauth2/token',
        new URLSearchParams({
          client_id: environment.discordClientId || '',
          client_secret: environment.discordClientSecret || '',
          grant_type: 'authorization_code',
          code,
          redirect_uri: environment.discordRedirectUri || '',
        }).toString(),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      );
      
      return response.data;
    } catch (error) {
      throw new UnauthorizedError('Failed to exchange authorization code');
    }
  }
}
