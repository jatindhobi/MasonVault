const API_BASE_URL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) ||
  'http://localhost:5000/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const firstFieldError = Array.isArray(payload.errors) && payload.errors[0]?.message;
    throw new Error(firstFieldError || payload.message || 'Request failed');
  }

  return payload;
}

export const authApi = {
  register(data) {
    return request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  login(data) {
    return request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  logout(refreshToken, accessToken) {
    return request('/auth/logout', {
      method: 'POST',
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
      body: JSON.stringify(refreshToken ? { refreshToken } : {}),
    });
  },
  me(accessToken) {
    return request('/auth/me', {
      method: 'GET',
      headers: { Authorization: `Bearer ${accessToken}` },
    });
  },
};
