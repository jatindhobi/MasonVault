import bcrypt from 'bcrypt';
import { User } from '../models/index.js';
import { ApiError } from '../middleware/error.middleware.js';
import {
  generateAuthTokens,
  hashToken,
  verifyRefreshToken,
} from './token.service.js';

export const BCRYPT_SALT_ROUNDS = 12;
const MAX_ACTIVE_REFRESH_TOKENS = 10;

function appendRefreshToken(user, refreshToken, expiresAt) {
  const now = new Date();
  const activeTokens = (user.refreshTokens || []).filter(
    (entry) => entry.expiresAt > now
  );

  activeTokens.push({
    tokenHash: hashToken(refreshToken),
    expiresAt,
    createdAt: now,
  });

  if (activeTokens.length > MAX_ACTIVE_REFRESH_TOKENS) {
    activeTokens.splice(0, activeTokens.length - MAX_ACTIVE_REFRESH_TOKENS);
  }

  user.refreshTokens = activeTokens;
}

export async function registerUser({ name, email, password, lodgeNumber }) {
  const normalizedEmail = email.trim().toLowerCase();

  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const hashedPassword = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

  const user = new User({
    name: name.trim(),
    email: normalizedEmail,
    password: hashedPassword,
    lodgeNumber: lodgeNumber.trim(),
  });

  const tokens = generateAuthTokens(user);
  appendRefreshToken(user, tokens.refreshToken, tokens.refreshExpiresAt);

  await user.save();

  return {
    user: user.toJSON(),
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    expiresIn: tokens.expiresIn,
  };
}

export async function loginUser({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();

  const user = await User.findOne({ email: normalizedEmail }).select(
    '+password +refreshTokens'
  );

  if (!user || !user.isActive) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const passwordValid = await bcrypt.compare(password, user.password);
  if (!passwordValid) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const tokens = generateAuthTokens(user);
  appendRefreshToken(user, tokens.refreshToken, tokens.refreshExpiresAt);

  await user.save();

  return {
    user: user.toJSON(),
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    expiresIn: tokens.expiresIn,
  };
}

export async function refreshUserSession(rawRefreshToken) {
  const decoded = verifyRefreshToken(rawRefreshToken);
  const tokenHash = hashToken(rawRefreshToken);

  const user = await User.findById(decoded.sub).select('+refreshTokens');
  if (!user || !user.isActive) {
    throw new ApiError(401, 'User account not found or inactive');
  }

  const now = new Date();
  const storedIndex = (user.refreshTokens || []).findIndex(
    (entry) => entry.tokenHash === tokenHash && entry.expiresAt > now
  );

  if (storedIndex === -1) {
    throw new ApiError(401, 'Refresh token has been revoked or expired');
  }

  // Rotate refresh token: remove consumed token before issuing the new pair
  user.refreshTokens.splice(storedIndex, 1);

  const tokens = generateAuthTokens(user);
  appendRefreshToken(user, tokens.refreshToken, tokens.refreshExpiresAt);

  await user.save();

  return {
    user: user.toJSON(),
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    expiresIn: tokens.expiresIn,
  };
}

export async function logoutUser({ refreshToken, userId }) {
  if (!refreshToken && !userId) {
    throw new ApiError(400, 'Refresh token or authenticated session is required');
  }

  if (refreshToken) {
    const tokenHash = hashToken(refreshToken);
    await User.updateOne(
      { 'refreshTokens.tokenHash': tokenHash },
      { $pull: { refreshTokens: { tokenHash } } }
    );
    return;
  }

  await User.updateOne({ _id: userId }, { $set: { refreshTokens: [] } });
}
