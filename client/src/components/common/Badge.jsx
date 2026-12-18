import { PRIORITY_META, STATUS_META } from '../../constants/application';

export function StatusBadge({ status }) {
  const meta = STATUS_META[status] || STATUS_META.Saved;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${meta.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const tone = PRIORITY_META[priority] || PRIORITY_META.Medium;
  return (
    <span
      className={`inline-flex items-center rounded-lg px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${tone}`}
    >
      {priority}
    </span>
  );
}
