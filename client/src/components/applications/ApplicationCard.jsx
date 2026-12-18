import { CalendarClock, CheckSquare, Clock, MapPin } from 'lucide-react';
import { APPLICATION_STATUSES } from '../../constants/application';
import { formatDateTime, getDeadlineUrgency } from '../../utils/dateUtils';
import { PriorityBadge } from '../common/Badge';
import { CompanyAvatar } from '../common/CompanyAvatar';

export function ApplicationCard({ application, onSelect, onStatusChange }) {
  const urgency =
    !['Rejected', 'Withdrawn'].includes(application.status)
      ? getDeadlineUrgency(application.deadline)
      : null;

  const nextInterview = (application.interviews || []).find(
    (item) =>
      item.status === 'Scheduled' &&
      new Date(item.scheduledAt).getTime() >= Date.now() - 2 * 60 * 60 * 1000
  );

  const totalTasks = (application.tasks || []).length;
  const completedTasks = (application.tasks || []).filter((t) => t.completed).length;
  const tags = (application.tags || []).slice(0, 2);

  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', application.id);
        e.dataTransfer.effectAllowed = 'move';
      }}
      onClick={() => onSelect(application)}
      className="group cursor-pointer rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <CompanyAvatar company={application.company} size="sm" />
          <div className="min-w-0">
            <h4 className="truncate text-sm font-bold text-slate-900 group-hover:text-indigo-700">
              {application.company}
            </h4>
            <p className="truncate text-xs font-medium text-slate-600">
              {application.roleTitle}
            </p>
          </div>
        </div>
        <PriorityBadge priority={application.priority} />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
          {application.workMode}
        </span>
        {application.location && (
          <span className="inline-flex items-center gap-1 truncate rounded-md bg-slate-50 px-1.5 py-0.5">
            <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
            <span className="truncate">{application.location}</span>
          </span>
        )}
        {tags.map((tag) => (
          <span
            key={tag}
            className="rounded-md bg-indigo-50 px-1.5 py-0.5 font-medium text-indigo-700"
          >
            {tag}
          </span>
        ))}
      </div>

      {nextInterview && (
        <div className="mt-3 flex items-center gap-2 rounded-xl border border-indigo-200/70 bg-indigo-50/70 px-2.5 py-2 text-[11px] font-semibold text-indigo-800">
          <CalendarClock className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
          <span className="truncate">
            {nextInterview.roundName} • {formatDateTime(nextInterview.scheduledAt)}
          </span>
        </div>
      )}

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <div className="flex items-center gap-2">
          {urgency && (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${urgency.tone}`}
            >
              <Clock className="h-2.5 w-2.5" />
              {urgency.label}
            </span>
          )}
          {totalTasks > 0 && (
            <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-600 tabular-nums">
              <CheckSquare className="h-3 w-3 text-slate-400" />
              {completedTasks}/{totalTasks}
            </span>
          )}
        </div>

        <select
          aria-label={`Change stage for ${application.company}`}
          value={application.status}
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => onStatusChange(application.id, e.target.value)}
          className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-white focus:border-indigo-500 focus:outline-none"
        >
          {APPLICATION_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
