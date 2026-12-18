const TOKEN_STORAGE_KEY = 'hiretrack_token';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export class ApiClientError extends Error {
  constructor(message, { status = 500, code = 'API_ERROR', details = null } = {}) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export async function apiRequest(path, { method = 'GET', body, headers = {}, skipAuthRedirect = false } = {}) {
  const token = getStoredToken();
  const requestHeaders = {
    ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...headers,
  };

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: requestHeaders,
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new ApiClientError('Unable to reach server. Please ensure the API is running.', {
      status: 0,
      code: 'NETWORK_ERROR',
    });
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    if (response.status === 401 && !skipAuthRedirect) {
      setStoredToken(null);
      window.dispatchEvent(new CustomEvent('hiretrack:unauthorized'));
    }

    throw new ApiClientError(
      payload?.error?.message || `Request failed with status ${response.status}`,
      {
        status: response.status,
        code: payload?.error?.code || 'API_ERROR',
        details: payload?.error?.details || null,
      }
    );
  }

  return payload?.data;
}
