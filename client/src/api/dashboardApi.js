import { apiRequest } from './client';

export function fetchDashboardSummary() {
  return apiRequest('/dashboard/summary');
}
