import { ApiError } from './error.middleware.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function collectEmailError(email, errors) {
  if (!isNonEmptyString(email)) {
    errors.push({ field: 'email', message: 'Email is required' });
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.push({ field: 'email', message: 'Email must be a valid email address' });
  }
}

export function validateRegister(req, _res, next) {
  const { name, email, password, lodgeNumber } = req.body || {};
  const errors = [];

  if (!isNonEmptyString(name) || name.trim().length < 2) {
    errors.push({ field: 'name', message: 'Name must be at least 2 characters' });
  } else if (name.trim().length > 100) {
    errors.push({ field: 'name', message: 'Name cannot exceed 100 characters' });
  }

  collectEmailError(email, errors);

  if (typeof password !== 'string' || password.length < 8) {
    errors.push({
      field: 'password',
      message: 'Password must be at least 8 characters',
    });
  } else if (password.length > 128) {
    errors.push({
      field: 'password',
      message: 'Password cannot exceed 128 characters',
    });
  }

  if (!isNonEmptyString(lodgeNumber)) {
    errors.push({
      field: 'lodgeNumber',
      message: 'Lodge number is required',
    });
  } else if (lodgeNumber.trim().length > 50) {
    errors.push({
      field: 'lodgeNumber',
      message: 'Lodge number cannot exceed 50 characters',
    });
  }

  if (errors.length > 0) {
    return next(new ApiError(400, 'Validation failed', errors));
  }

  return next();
}

export function validateLogin(req, _res, next) {
  const { email, password } = req.body || {};
  const errors = [];

  collectEmailError(email, errors);

  if (typeof password !== 'string' || password.length === 0) {
    errors.push({ field: 'password', message: 'Password is required' });
  }

  if (errors.length > 0) {
    return next(new ApiError(400, 'Validation failed', errors));
  }

  return next();
}

export function validateRefresh(req, _res, next) {
  const token = req.body?.refreshToken || req.cookies?.refreshToken;

  if (!isNonEmptyString(token)) {
    return next(
      new ApiError(400, 'Validation failed', [
        { field: 'refreshToken', message: 'Refresh token is required' },
      ])
    );
  }

  return next();
}

export function validateLogout(req, _res, next) {
  const { refreshToken } = req.body || {};

  if (refreshToken !== undefined && !isNonEmptyString(refreshToken)) {
    return next(
      new ApiError(400, 'Validation failed', [
        { field: 'refreshToken', message: 'Refresh token must be a non-empty string' },
      ])
    );
  }

  return next();
}
