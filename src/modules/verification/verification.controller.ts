import { Request, Response, NextFunction } from 'express';
import { VerificationService } from './verification.service';

export class VerificationController {
  private verificationService = new VerificationService();

  public initiate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId, platform, externalName } = req.body;

      if (!userId || !platform || !externalName) {
        res.status(400).json({ success: false, message: 'Missing required parameters' });
        return;
      }

      const accountLink = await this.verificationService.initiateLink(
        userId as string,
        platform as string,
        externalName as string
      );

      res.status(201).json({ success: true, accountLink });
    } catch (error) {
      next(error);
    }
  };
}

export const verificationController = new VerificationController();
