import {
  loginUser,
  logoutUser,
  refreshUserSession,
  registerUser,
} from '../services/auth.service.js';
import {
  REFRESH_TOKEN_TTL_MS,
  verifyAccessToken,
} from '../services/token.service.js';

const REFRESH_COOKIE_NAME = 'refreshToken';

function getCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: REFRESH_TOKEN_TTL_MS,
    path: '/api/auth',
  };
}

function sendAuthResponse(res, statusCode, message, authResult) {
  res.cookie(REFRESH_COOKIE_NAME, authResult.refreshToken, getCookieOptions());

  return res.status(statusCode).json({
    success: true,
    message,
    data: {
      user: authResult.user,
      accessToken: authResult.accessToken,
      refreshToken: authResult.refreshToken,
      tokenType: 'Bearer',
      expiresIn: authResult.expiresIn,
    },
  });
}

export class AuthController {
  static async register(req, res, next) {
    try {
      const { name, email, password, lodgeNumber } = req.body;
      const result = await registerUser({ name, email, password, lodgeNumber });
      return sendAuthResponse(res, 201, 'Registration successful', result);
    } catch (error) {
      return next(error);
    }
  }

  static async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const result = await loginUser({ email, password });
      return sendAuthResponse(res, 200, 'Login successful', result);
    } catch (error) {
      return next(error);
    }
  }

  static async refresh(req, res, next) {
    try {
      const token = req.body?.refreshToken || req.cookies?.[REFRESH_COOKIE_NAME];
      const result = await refreshUserSession(token);
      return sendAuthResponse(res, 200, 'Token refreshed', result);
    } catch (error) {
      return next(error);
    }
  }

  static async logout(req, res, next) {
    try {
      const refreshToken =
        req.body?.refreshToken || req.cookies?.[REFRESH_COOKIE_NAME] || null;

      let userId = null;
      const authHeader = req.headers.authorization || '';
      if (!refreshToken && authHeader.startsWith('Bearer ')) {
        try {
          const decoded = verifyAccessToken(authHeader.slice(7).trim());
          userId = decoded.sub;
        } catch {
          // Ignore expired/invalid access token when no refreshToken is supplied;
          // service will reject if neither is valid.
        }
      }

      await logoutUser({ refreshToken, userId });

      res.clearCookie(REFRESH_COOKIE_NAME, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/api/auth',
      });

      return res.status(200).json({
        success: true,
        message: 'Logged out successfully',
      });
    } catch (error) {
      return next(error);
    }
  }

  static async me(req, res) {
    return res.status(200).json({
      success: true,
      data: {
        user: req.user.toJSON(),
      },
    });
  }
}
