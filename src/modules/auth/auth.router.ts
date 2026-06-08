import { Router } from 'express';
import { authController } from './auth.controller';
import { rateLimiter } from '../../core/middleware/rate-limiter.middleware';

const router = Router();

const callbackRateLimiter = rateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 5,
});

router.get('/discord', authController.initiateDiscordAuth);
router.get('/discord/callback', callbackRateLimiter, authController.handleDiscordCallback);

export { router as authRouter };
