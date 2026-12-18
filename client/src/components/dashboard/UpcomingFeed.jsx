import { ArrowRight, Calendar, Clock, ExternalLink, History, Video } from 'lucide-react';
import { formatDateTime, getDeadlineUrgency } from '../../utils/dateUtils';
import { PriorityBadge, StatusBadge } from '../common/Badge';
import { CompanyAvatar } from '../common/CompanyAvatar';

export function UpcomingFeed({
  upcomingInterviews,
  upcomingDeadlines,
  recentActivity,
  onOpenApplication,
  onViewSchedule,
}) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Upcoming Interviews */}
      <div className="card-surface p-6">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">Upcoming Interviews</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Scheduled rounds ordered chronologically
            </p>
          </div>
          <button
            type="button"
            onClick={onViewSchedule}
            className="btn-ghost px-2.5 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 hover:text-indigo-700"
          >
            Full schedule <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          {upcomingInterviews.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-10 text-center text-sm text-slate-500">
              No upcoming interviews scheduled. Open any application to add a round.
            </div>
          ) : (
            upcomingInterviews.slice(0, 4).map((item) => {
              const dt = new Date(item.scheduledAt);
              const month = dt.toLocaleDateString(undefined, { month: 'short' }).toUpperCase();
              const day = dt.getDate();

              return (
                <div
                  key={item.id}
                  onClick={() => onOpenApplication(item.applicationId)}
                  className="group cursor-pointer rounded-2xl border border-slate-200/90 bg-white p-3.5 transition-all duration-150 hover:border-indigo-300 hover:bg-indigo-50/20 hover:shadow-sm"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-200/70">
                      <span className="text-[10px] font-bold tracking-wider">{month}</span>
                      <span className="text-base font-bold leading-none tabular-nums">{day}</span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-slate-900 group-hover:text-indigo-700">
                            {item.roundName}
                          </p>
                          <p className="truncate text-xs font-medium text-slate-600">
                            {item.company} — {item.roleTitle}
                          </p>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200/70">
                          <Video className="h-3 w-3" />
                          {item.format}
                        </span>
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                          <Calendar className="h-3.5 w-3.5 text-indigo-500" />
                          {formatDateTime(item.scheduledAt)} ({item.durationMinutes}m)
                        </span>
                        {item.meetingLink && (
                          <a
                            href={item.meetingLink}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-indigo-700"
                          >
                            Join <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Approaching Deadlines */}
      <div className="card-surface p-6">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">Application Deadlines</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Active roles with closing or follow-up dates
            </p>
          </div>
          <button
            type="button"
            onClick={onViewSchedule}
            className="btn-ghost px-2.5 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 hover:text-indigo-700"
          >
            All deadlines <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          {upcomingDeadlines.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-10 text-center text-sm text-slate-500">
              No active deadlines set. Add deadlines on applications to stay ahead.
            </div>
          ) : (
            upcomingDeadlines.slice(0, 4).map((item) => {
              const urgency = getDeadlineUrgency(item.deadline);
              return (
                <div
                  key={item.applicationId}
                  onClick={() => onOpenApplication(item.applicationId)}
                  className="group cursor-pointer rounded-2xl border border-slate-200/90 bg-white p-3.5 transition-all duration-150 hover:border-indigo-300 hover:bg-slate-50 hover:shadow-sm"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <CompanyAvatar company={item.company} size="md" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900 group-hover:text-indigo-700">
                          {item.company}
                        </p>
                        <p className="truncate text-xs text-slate-600">{item.roleTitle}</p>
                      </div>
                    </div>
                    {urgency && (
                      <span
                        className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${urgency.tone}`}
                      >
                        <Clock className="h-3 w-3" />
                        {urgency.label}
                      </span>
                    )}
                  </div>
                  <div className="mt-3 flex items-center gap-2 pl-[52px]">
                    <StatusBadge status={item.status} />
                    <PriorityBadge priority={item.priority} />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card-surface p-6 lg:col-span-2">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-indigo-600" />
          <h2 className="text-base font-bold text-slate-900">Recent Pipeline Activity</h2>
        </div>
        <p className="mt-0.5 text-xs text-slate-500">
          Latest application status updates and milestones
        </p>

        {recentActivity.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">No activity recorded yet.</p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {recentActivity.slice(0, 5).map((entry) => (
              <div
                key={entry.id}
                onClick={() => onOpenApplication(entry.applicationId)}
                className="flex cursor-pointer flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm transition hover:bg-slate-50"
              >
                <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                  <CompanyAvatar company={entry.company} size="sm" />
                  <span className="font-semibold text-slate-900">{entry.company}</span>
                  <span className="text-slate-300">•</span>
                  <span className="truncate text-slate-600">{entry.roleTitle}</span>
                  <StatusBadge status={entry.toStatus} />
                  {entry.note && (
                    <span className="truncate text-xs text-slate-500">— {entry.note}</span>
                  )}
                </div>
                <span className="text-xs font-medium text-slate-400 tabular-nums">
                  {formatDateTime(entry.changedAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
