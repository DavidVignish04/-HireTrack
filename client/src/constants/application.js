export const APPLICATION_STATUSES = [
  'Saved',
  'Applied',
  'Assessment',
  'Interviewing',
  'Offer',
  'Rejected',
  'Withdrawn',
];

export const JOB_TYPES = ['Full-time', 'Internship', 'Contract', 'Part-time'];
export const WORK_MODES = ['Remote', 'Hybrid', 'Onsite'];
export const PRIORITIES = ['High', 'Medium', 'Low'];
export const INTERVIEW_ROUND_TYPES = [
  'Recruiter Screen',
  'Online Assessment',
  'Technical',
  'System Design',
  'Behavioral',
  'Hiring Manager',
  'Final',
];
export const INTERVIEW_FORMATS = ['Video', 'Phone', 'Onsite', 'Take-Home'];
export const INTERVIEW_STATUSES = ['Scheduled', 'Completed', 'Cancelled'];

export const STATUS_META = {
  Saved: {
    badge: 'bg-slate-100 text-slate-700 ring-slate-200',
    dot: 'bg-slate-400',
    bar: 'bg-slate-400',
    columnHeader: 'border-t-slate-400',
  },
  Applied: {
    badge: 'bg-blue-50 text-blue-700 ring-blue-200',
    dot: 'bg-blue-500',
    bar: 'bg-blue-500',
    columnHeader: 'border-t-blue-500',
  },
  Assessment: {
    badge: 'bg-amber-50 text-amber-700 ring-amber-200',
    dot: 'bg-amber-500',
    bar: 'bg-amber-500',
    columnHeader: 'border-t-amber-500',
  },
  Interviewing: {
    badge: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
    dot: 'bg-indigo-500',
    bar: 'bg-indigo-500',
    columnHeader: 'border-t-indigo-500',
  },
  Offer: {
    badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    dot: 'bg-emerald-500',
    bar: 'bg-emerald-500',
    columnHeader: 'border-t-emerald-500',
  },
  Rejected: {
    badge: 'bg-rose-50 text-rose-700 ring-rose-200',
    dot: 'bg-rose-500',
    bar: 'bg-rose-400',
    columnHeader: 'border-t-rose-400',
  },
  Withdrawn: {
    badge: 'bg-zinc-100 text-zinc-600 ring-zinc-200',
    dot: 'bg-zinc-400',
    bar: 'bg-zinc-400',
    columnHeader: 'border-t-zinc-400',
  },
};

export const PRIORITY_META = {
  High: 'bg-rose-50 text-rose-700 ring-rose-200',
  Medium: 'bg-amber-50 text-amber-700 ring-amber-200',
  Low: 'bg-slate-100 text-slate-600 ring-slate-200',
};
