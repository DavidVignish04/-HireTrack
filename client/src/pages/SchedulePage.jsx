import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  CalendarClock,
  Check,
  Clock,
  ExternalLink,
  History,
  Video,
} from 'lucide-react';
import { fetchDashboardSummary } from '../api/dashboardApi';
import { PriorityBadge, StatusBadge } from '../components/common/Badge';
import { CompanyAvatar } from '../components/common/CompanyAvatar';
import { Spinner } from '../components/common/Spinner';
import { formatDate, formatDateTime, getDeadlineUrgency } from '../utils/dateUtils';

export function SchedulePage({
  refreshTrigger,
  onOpenApplicationById,
  onCompleteInterview,
}) {
  const [summary, setSummary] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSchedule = useCallback(async () => {
    try {
      setError('');
      const data = await fetchDashboardSummary();
      setSummary(data);
    } catch (err) {
      setError(err.message || 'Unable to load schedule.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSchedule();
  }, [loadSchedule, refreshTrigger]);

  if (loading) {
    return (
      <div className="py-20">
        <Spinner size="lg" label="Loading interviews and deadlines..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
        {error}
      </div>
    );
  }

  const upcomingInterviews = summary?.upcomingInterviews || [];
  const upcomingDeadlines = summary?.upcomingDeadlines || [];
  const pastInterviews = summary?.pastInterviews || [];

  const tabs = [
    { id: 'all', label: 'All Agenda' },
    { id: 'interviews', label: `Upcoming Interviews (${upcomingInterviews.length})` },
    { id: 'deadlines', label: `Deadlines (${upcomingDeadlines.length})` },
    { id: 'past', label: `Past History (${pastInterviews.length})` },
  ];

  const showInterviews = activeTab === 'all' || activeTab === 'interviews';
  const showDeadlines = activeTab === 'all' || activeTab === 'deadlines';
  const showPast = activeTab === 'all' || activeTab === 'past';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Interviews & Deadlines
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Stay on top of upcoming interview rounds, meeting links, and cutoff dates.
          </p>
        </div>

        <div className="segmented-tabs overflow-x-auto" role="tablist" aria-label="Schedule filter tabs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`segmented-tab shrink-0 ${
                activeTab === tab.id ? 'segmented-tab-active' : 'segmented-tab-idle'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div
        className={`grid grid-cols-1 gap-6 ${
          showInterviews && showDeadlines ? 'lg:grid-cols-2' : ''
        }`}
      >
        {/* Upcoming Interviews */}
        {showInterviews && (
          <section className="card-surface p-6">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <CalendarClock className="h-4 w-4 text-indigo-600" />
                Upcoming Interviews ({upcomingInterviews.length})
              </h2>
            </div>

            <div className="mt-4 space-y-3">
              {upcomingInterviews.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-10 text-center text-sm text-slate-500">
                  No upcoming interviews scheduled.
                </div>
              ) : (
                upcomingInterviews.map((round) => {
                  const dt = new Date(round.scheduledAt);
                  const month = dt
                    .toLocaleDateString(undefined, { month: 'short' })
                    .toUpperCase();
                  const day = dt.getDate();

                  return (
                    <div
                      key={round.id}
                      className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm transition-all duration-150 hover:border-indigo-300 hover:shadow-md"
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-200/70">
                          <span className="text-[10px] font-bold tracking-wider">{month}</span>
                          <span className="text-base font-bold leading-none tabular-nums">
                            {day}
                          </span>
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <h3 className="text-sm font-bold text-slate-900">
                                {round.roundName}
                              </h3>
                              <p className="text-xs font-medium text-slate-600">
                                {round.company} • {round.roleTitle}
                              </p>
                            </div>
                            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200/70">
                              <Video className="h-3 w-3" />
                              {round.format}
                            </span>
                          </div>

                          <p className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                            <Clock className="h-3.5 w-3.5 text-indigo-500" />
                            {formatDateTime(round.scheduledAt)} • {round.durationMinutes} min
                          </p>

                          {round.prepNotes && (
                            <p className="mt-2.5 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
                              {round.prepNotes}
                            </p>
                          )}

                          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                            <button
                              type="button"
                              onClick={() => onOpenApplicationById(round.applicationId)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:underline"
                            >
                              Open details <ArrowRight className="h-3 w-3" />
                            </button>

                            <div className="flex items-center gap-2">
                              {round.meetingLink && (
                                <a
                                  href={round.meetingLink}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="btn-secondary px-3 py-1.5 text-xs"
                                >
                                  Join <ExternalLink className="h-3 w-3" />
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  onCompleteInterview(round.applicationId, round.id)
                                }
                                className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200 transition hover:bg-emerald-100"
                              >
                                <Check className="h-3.5 w-3.5" />
                                Mark Completed
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        )}

        {/* Deadlines */}
        {showDeadlines && (
          <section className="card-surface p-6">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Clock className="h-4 w-4 text-amber-600" />
              Application Deadlines ({upcomingDeadlines.length})
            </h2>

            <div className="mt-4 space-y-3">
              {upcomingDeadlines.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-10 text-center text-sm text-slate-500">
                  No active deadlines set.
                </div>
              ) : (
                upcomingDeadlines.map((item) => {
                  const urgency = getDeadlineUrgency(item.deadline);
                  return (
                    <div
                      key={item.applicationId}
                      onClick={() => onOpenApplicationById(item.applicationId)}
                      className="group cursor-pointer rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm transition-all duration-150 hover:border-indigo-300 hover:bg-slate-50 hover:shadow-md"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <CompanyAvatar company={item.company} size="md" />
                          <div className="min-w-0">
                            <h3 className="truncate text-sm font-bold text-slate-900 group-hover:text-indigo-700">
                              {item.company}
                            </h3>
                            <p className="truncate text-xs text-slate-600">{item.roleTitle}</p>
                          </div>
                        </div>
                        {urgency && (
                          <span
                            className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${urgency.tone}`}
                          >
                            {urgency.label}
                          </span>
                        )}
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pl-[52px]">
                        <div className="flex items-center gap-2">
                          <StatusBadge status={item.status} />
                          <PriorityBadge priority={item.priority} />
                        </div>
                        <span className="text-xs font-medium text-slate-500 tabular-nums">
                          {formatDate(item.deadline)}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        )}
      </div>

      {/* Past Interviews */}
      {showPast && (
        <section className="card-surface p-6">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <History className="h-4 w-4 text-slate-500" />
            Past & Completed Interviews ({pastInterviews.length})
          </h2>

          {pastInterviews.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">
              No completed or past interviews yet.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {pastInterviews.map((round) => (
                <div
                  key={round.id}
                  onClick={() => onOpenApplicationById(round.applicationId)}
                  className="flex cursor-pointer flex-wrap items-center justify-between gap-3 rounded-xl px-3 py-3 transition hover:bg-slate-50"
                >
                  <div className="flex items-center gap-3">
                    <CompanyAvatar company={round.company} size="sm" />
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {round.company} — {round.roundName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {round.roleTitle} • {round.roundType}
                        {round.outcomeNotes ? ` • ${round.outcomeNotes}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
                      {round.status}
                    </span>
                    <span className="text-xs font-medium text-slate-400 tabular-nums">
                      {formatDateTime(round.scheduledAt)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
