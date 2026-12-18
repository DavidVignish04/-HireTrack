import { apiRequest } from './client';

export function registerUser(payload) {
  return apiRequest('/auth/register', {
    method: 'POST',
    body: payload,
    skipAuthRedirect: true,
  });
}

export function loginUser(payload) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: payload,
    skipAuthRedirect: true,
  });
}

export function loginDemoUser() {
  return apiRequest('/auth/demo', {
    method: 'POST',
    skipAuthRedirect: true,
  });
}

export function resetDemoWorkspace() {
  return apiRequest('/auth/demo/reset', {
    method: 'POST',
  });
}

export function fetchCurrentUser() {
  return apiRequest('/auth/me');
}

export function logoutUser() {
  return apiRequest('/auth/logout', {
    method: 'POST',
    skipAuthRedirect: true,
  });
}
