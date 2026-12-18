import { Calendar, Eye, Trash2 } from 'lucide-react';
import { APPLICATION_STATUSES } from '../../constants/application';
import { formatDate, getDeadlineUrgency } from '../../utils/dateUtils';
import { PriorityBadge } from '../common/Badge';
import { CompanyAvatar } from '../common/CompanyAvatar';

export function ApplicationsTable({
  applications,
  onSelectApplication,
  onStatusChange,
  onDeleteApplication,
}) {
  return (
    <div className="card-surface overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50/90 text-xs font-bold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3.5">Company & Role</th>
              <th className="px-4 py-3.5">Stage</th>
              <th className="px-4 py-3.5">Priority</th>
              <th className="px-4 py-3.5">Work Mode</th>
              <th className="px-4 py-3.5">Applied</th>
              <th className="px-4 py-3.5">Deadline</th>
              <th className="px-4 py-3.5">Interviews</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {applications.map((app) => {
              const urgency =
                !['Rejected', 'Withdrawn'].includes(app.status)
                  ? getDeadlineUrgency(app.deadline)
                  : null;
              const scheduledInterviews = (app.interviews || []).filter(
                (i) => i.status === 'Scheduled'
              ).length;

              return (
                <tr
                  key={app.id}
                  onClick={() => onSelectApplication(app)}
                  className="group cursor-pointer transition hover:bg-indigo-50/25"
                >
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <CompanyAvatar company={app.company} size="sm" />
                      <div>
                        <div className="font-bold text-slate-900 group-hover:text-indigo-700">
                          {app.company}
                        </div>
                        <div className="text-xs font-medium text-slate-600">{app.roleTitle}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                    <select
                      aria-label={`Stage for ${app.company}`}
                      value={app.status}
                      onChange={(e) => onStatusChange(app.id, e.target.value)}
                      className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 focus:border-indigo-500 focus:outline-none"
                    >
                      {APPLICATION_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3.5">
                    <PriorityBadge priority={app.priority} />
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-600">
                    <div className="font-semibold text-slate-700">{app.workMode}</div>
                    {app.location && <div className="text-slate-400">{app.location}</div>}
                  </td>
                  <td className="px-4 py-3.5 text-xs font-medium text-slate-600 tabular-nums">
                    {formatDate(app.appliedDate)}
                  </td>
                  <td className="px-4 py-3.5 text-xs">
                    {urgency ? (
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${urgency.tone}`}
                      >
                        {urgency.label}
                      </span>
                    ) : (
                      <span className="text-slate-400">{formatDate(app.deadline)}</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-600 tabular-nums">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100/80 px-2 py-1 font-medium">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      {(app.interviews || []).length} total
                      {scheduledInterviews > 0 && (
                        <span className="font-bold text-indigo-600">
                          • {scheduledInterviews} upcoming
                        </span>
                      )}
                    </span>
                  </td>
                  <td
                    className="px-4 py-3.5 text-right"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onSelectApplication(app)}
                        title="Open details"
                        aria-label={`View ${app.company} details`}
                        className="rounded-xl p-2 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteApplication(app)}
                        title="Delete application"
                        aria-label={`Delete ${app.company}`}
                        className="rounded-xl p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
