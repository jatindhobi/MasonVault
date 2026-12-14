import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { getEnvConfig } from '../config/env.js';
import { ApiError } from '../middleware/error.middleware.js';

export const ACCESS_TOKEN_EXPIRES_IN = '15m';
export const REFRESH_TOKEN_EXPIRES_IN = '7d';
export const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function generateAccessToken(user) {
  const { jwtSecret } = getEnvConfig();
  return jwt.sign(
    {
      sub: user.id || user._id.toString(),
      email: user.email,
      role: user.role,
      lodgeNumber: user.lodgeNumber,
      type: 'access',
    },
    jwtSecret,
    { expiresIn: ACCESS_TOKEN_EXPIRES_IN }
  );
}

export function generateRefreshToken(user) {
  const { jwtRefreshSecret } = getEnvConfig();
  return jwt.sign(
    {
      sub: user.id || user._id.toString(),
      jti: crypto.randomUUID(),
      type: 'refresh',
    },
    jwtRefreshSecret,
    { expiresIn: REFRESH_TOKEN_EXPIRES_IN }
  );
}

export function generateAuthTokens(user) {
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);
  const refreshExpiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);

  return {
    accessToken,
    refreshToken,
    expiresIn: ACCESS_TOKEN_EXPIRES_IN,
    refreshExpiresIn: REFRESH_TOKEN_EXPIRES_IN,
    refreshExpiresAt,
  };
}

export function verifyAccessToken(token) {
  const { jwtSecret } = getEnvConfig();
  const decoded = jwt.verify(token, jwtSecret);
  if (decoded.type !== 'access') {
    throw new ApiError(401, 'Invalid access token type');
  }
  return decoded;
}

export function verifyRefreshToken(token) {
  const { jwtRefreshSecret } = getEnvConfig();
  try {
    const decoded = jwt.verify(token, jwtRefreshSecret);
    if (decoded.type !== 'refresh') {
      throw new ApiError(401, 'Invalid refresh token type');
    }
    return decoded;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(401, 'Invalid or expired refresh token');
  }
}
