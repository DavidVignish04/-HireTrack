import { apiRequest } from './client';

export function listApplications(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== 'All') {
      params.set(key, String(value));
    }
  });
  const query = params.toString();
  return apiRequest(`/applications${query ? `?${query}` : ''}`);
}

export function getApplication(id) {
  return apiRequest(`/applications/${id}`);
}

export function createApplication(payload) {
  return apiRequest('/applications', {
    method: 'POST',
    body: payload,
  });
}

export function updateApplication(id, payload) {
  return apiRequest(`/applications/${id}`, {
    method: 'PUT',
    body: payload,
  });
}

export function updateApplicationStatus(id, status, note = '') {
  return apiRequest(`/applications/${id}/status`, {
    method: 'PATCH',
    body: { status, note },
  });
}

export function deleteApplication(id) {
  return apiRequest(`/applications/${id}`, {
    method: 'DELETE',
  });
}

export function addInterview(applicationId, payload) {
  return apiRequest(`/applications/${applicationId}/interviews`, {
    method: 'POST',
    body: payload,
  });
}

export function updateInterview(applicationId, interviewId, payload) {
  return apiRequest(`/applications/${applicationId}/interviews/${interviewId}`, {
    method: 'PATCH',
    body: payload,
  });
}

export function deleteInterview(applicationId, interviewId) {
  return apiRequest(`/applications/${applicationId}/interviews/${interviewId}`, {
    method: 'DELETE',
  });
}

export function addTask(applicationId, payload) {
  return apiRequest(`/applications/${applicationId}/tasks`, {
    method: 'POST',
    body: payload,
  });
}

export function updateTask(applicationId, taskId, payload) {
  return apiRequest(`/applications/${applicationId}/tasks/${taskId}`, {
    method: 'PATCH',
    body: payload,
  });
}

export function deleteTask(applicationId, taskId) {
  return apiRequest(`/applications/${applicationId}/tasks/${taskId}`, {
    method: 'DELETE',
  });
}
