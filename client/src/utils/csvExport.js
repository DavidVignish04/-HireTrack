import { formatDate } from './dateUtils';

function escapeCsvCell(value) {
  const str = String(value ?? '');
  const sanitized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(sanitized)) {
    return `"${sanitized.replace(/"/g, '""')}"`;
  }
  return sanitized;
}

export function exportApplicationsToCsv(applications) {
  const headers = [
    'Company',
    'Role Title',
    'Status',
    'Priority',
    'Job Type',
    'Work Mode',
    'Location',
    'Salary Range',
    'Applied Date',
    'Deadline',
    'Interviews',
    'Source',
    'Job URL',
  ];

  const rows = applications.map((app) => [
    app.company,
    app.roleTitle,
    app.status,
    app.priority,
    app.jobType,
    app.workMode,
    app.location,
    app.salaryRange,
    app.appliedDate ? formatDate(app.appliedDate) : '',
    app.deadline ? formatDate(app.deadline) : '',
    (app.interviews || []).length,
    app.source,
    app.jobUrl,
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `hiretrack-applications-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
