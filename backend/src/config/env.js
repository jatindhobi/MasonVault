import crypto from 'node:crypto';
import dotenv from 'dotenv';

dotenv.config();

const DEFAULT_ORIGINS = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175',
];

function deriveRefreshSecret(jwtSecret) {
  if (!jwtSecret) return '';
  return crypto
    .createHmac('sha256', jwtSecret)
    .update('masonvault-refresh-token-secret')
    .digest('hex');
}

export function getEnvConfig() {
  const jwtSecret = process.env.JWT_SECRET || '';
  const jwtRefreshSecret =
    process.env.JWT_REFRESH_SECRET || deriveRefreshSecret(jwtSecret);

  const clientOrigins = process.env.CLIENT_ORIGIN
    ? process.env.CLIENT_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean)
    : DEFAULT_ORIGINS;

  return {
    port: Number(process.env.PORT) || 5000,
    mongoUri: process.env.MONGO_URI || '',
    jwtSecret,
    jwtRefreshSecret,
    nodeEnv: process.env.NODE_ENV || 'development',
    clientOrigins,
  };
}

export function validateEnvConfig(config = getEnvConfig()) {
  const missing = [];
  if (!config.mongoUri) missing.push('MONGO_URI');
  if (!config.jwtSecret) missing.push('JWT_SECRET');

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variable(s): ${missing.join(', ')}. Check backend/.env.`
    );
  }
}
