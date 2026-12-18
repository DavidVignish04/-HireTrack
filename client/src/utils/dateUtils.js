export function formatDate(value, options = { month: 'short', day: 'numeric', year: 'numeric' }) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(undefined, options);
}

export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function toInputDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function toInputDateTime(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export function getDeadlineUrgency(deadline) {
  if (!deadline) return null;
  const target = new Date(deadline);
  if (Number.isNaN(target.getTime())) return null;

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfTarget = new Date(target.getFullYear(), target.getMonth(), target.getDate());
  const diffDays = Math.round((startOfTarget - startOfToday) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return {
      label: `${Math.abs(diffDays)}d overdue`,
      tone: 'bg-rose-50 text-rose-700 ring-rose-200',
      isUrgent: true,
      diffDays,
    };
  }
  if (diffDays === 0) {
    return {
      label: 'Due today',
      tone: 'bg-amber-50 text-amber-800 ring-amber-200',
      isUrgent: true,
      diffDays,
    };
  }
  if (diffDays <= 3) {
    return {
      label: `Due in ${diffDays}d`,
      tone: 'bg-amber-50 text-amber-700 ring-amber-200',
      isUrgent: true,
      diffDays,
    };
  }
  if (diffDays <= 7) {
    return {
      label: `In ${diffDays}d`,
      tone: 'bg-blue-50 text-blue-700 ring-blue-200',
      isUrgent: false,
      diffDays,
    };
  }
  return {
    label: formatDate(deadline, { month: 'short', day: 'numeric' }),
    tone: 'bg-slate-100 text-slate-600 ring-slate-200',
    isUrgent: false,
    diffDays,
  };
}
