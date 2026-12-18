import { ArrowUpRight, Award, Briefcase, CalendarClock, ClockAlert } from 'lucide-react';

export function KpiCards({ metrics, nextInterview, onNavigate }) {
  const cards = [
    {
      label: 'Total Applications',
      value: metrics.totalApplications,
      helper: `${metrics.activePipelineCount} active in pipeline`,
      icon: Briefcase,
      accent: 'from-indigo-500 to-violet-500',
      iconTone: 'bg-indigo-50 text-indigo-600 ring-indigo-200/70',
      to: '/applications',
    },
    {
      label: 'Upcoming Interviews',
      value: metrics.upcomingInterviewsCount,
      helper: nextInterview
        ? `Next: ${nextInterview.company} (${nextInterview.roundType})`
        : 'No interviews scheduled',
      icon: CalendarClock,
      accent: 'from-sky-500 to-blue-600',
      iconTone: 'bg-sky-50 text-sky-600 ring-sky-200/70',
      to: '/schedule',
    },
    {
      label: 'Deadlines (7 Days)',
      value: metrics.deadlinesWithin7Days,
      helper: `${metrics.openTasksCount} open prep tasks`,
      icon: ClockAlert,
      accent:
        metrics.deadlinesWithin7Days > 0
          ? 'from-amber-500 to-orange-500'
          : 'from-slate-400 to-slate-500',
      iconTone:
        metrics.deadlinesWithin7Days > 0
          ? 'bg-amber-50 text-amber-600 ring-amber-200/70'
          : 'bg-slate-100 text-slate-600 ring-slate-200',
      to: '/schedule',
    },
    {
      label: 'Offers & Response',
      value: metrics.offersCount,
      helper: `${metrics.responseRate}% progressed past applied`,
      icon: Award,
      accent: 'from-emerald-500 to-teal-500',
      iconTone: 'bg-emerald-50 text-emerald-600 ring-emerald-200/70',
      to: '/applications?status=Offer',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(({ label, value, helper, icon: Icon, accent, iconTone, to }) => (
        <div
          key={label}
          onClick={() => onNavigate?.(to)}
          role={onNavigate ? 'button' : undefined}
          tabIndex={onNavigate ? 0 : undefined}
          onKeyDown={(e) => {
            if (onNavigate && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              onNavigate(to);
            }
          }}
          className={`group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm transition-all duration-150 ${
            onNavigate ? 'cursor-pointer hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md' : ''
          }`}
        >
          <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${accent}`} />
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {label}
              </p>
              <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                {value}
              </p>
            </div>
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl ring-1 ring-inset ${iconTone}`}
            >
              <Icon className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3.5 flex items-center justify-between gap-2">
            <p className="truncate text-xs font-medium text-slate-500">{helper}</p>
            {onNavigate && (
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-300 transition group-hover:text-indigo-600" />
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
