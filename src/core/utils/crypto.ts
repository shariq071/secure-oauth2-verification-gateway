import { randomBytes } from 'crypto';

export function generateRandomHexString(sizeBytes: number = 32): string {
  return randomBytes(sizeBytes).toString('hex');
}
