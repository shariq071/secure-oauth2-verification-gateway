import { Request, Response, NextFunction } from 'express';
import { AuthService } from './auth.service';

export class AuthController {
  private authService = new AuthService();

  public initiateDiscordAuth = (req: Request, res: Response, next: NextFunction): void => {
    const state = this.authService.generateOAuthState();
    const authUrl = this.authService.getDiscordAuthUrl(state);
    
    res.redirect(authUrl);
  };

  public handleDiscordCallback = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { code, state } = req.query;

      if (typeof code !== 'string' || typeof state !== 'string') {
        res.status(400).json({ success: false, message: 'Invalid callback parameters' });
        return;
      }

      const ipAddress = req.ip || req.socket?.remoteAddress || 'unknown';
      const userAgent = req.headers['user-agent'] || 'unknown';

      const user = await this.authService.handleCallback(code, state, ipAddress, userAgent);

      res.json({ success: true, user });
    } catch (error) {
      next(error);
    }
  };
}

export const authController = new AuthController();
