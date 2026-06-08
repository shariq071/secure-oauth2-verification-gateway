import { Router } from 'express';
import { verificationController } from './verification.controller';

const router = Router();

router.post('/link', verificationController.initiate);

export { router as verificationRouter };
