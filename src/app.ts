import express from 'express';
import { errorHandler } from './core/middleware/error.middleware';
import { authRouter } from './modules/auth/auth.router';
import { verificationRouter } from './modules/verification/verification.router';

const app = express();

app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'healthy' });
});

app.use('/api/v1/auth', authRouter);
app.use('/api/v1/verification', verificationRouter);

app.use(errorHandler);

export { app };
