import { ArrowRight } from 'lucide-react';
import { APPLICATION_STATUSES, STATUS_META } from '../../constants/application';

export function PipelineChart({ statusCounts, totalApplications, onSelectStatus }) {
  const safeTotal = Math.max(totalApplications, 1);

  return (
    <div className="card-surface p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">Pipeline Breakdown</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Click any stage below to jump directly to filtered applications
          </p>
        </div>
        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200/70 tabular-nums">
          {totalApplications} total applications
        </span>
      </div>

      {/* Stacked proportion bar */}
      <div className="mt-5 flex h-3.5 w-full overflow-hidden rounded-full bg-slate-100 p-0.5 ring-1 ring-inset ring-slate-200/70">
        {totalApplications > 0 &&
          APPLICATION_STATUSES.map((status) => {
            const count = statusCounts?.[status] || 0;
            if (count === 0) return null;
            const width = `${(count / safeTotal) * 100}%`;
            const meta = STATUS_META[status];
            return (
              <div
                key={status}
                style={{ width }}
                title={`${status}: ${count}`}
                className={`${meta.bar} transition-all duration-300 first:rounded-l-full last:rounded-r-full`}
              />
            );
          })}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
        {APPLICATION_STATUSES.map((status) => {
          const count = statusCounts?.[status] || 0;
          const pct = totalApplications > 0 ? Math.round((count / safeTotal) * 100) : 0;
          const meta = STATUS_META[status];
          return (
            <button
              key={status}
              type="button"
              onClick={() => onSelectStatus?.(status)}
              className="group flex w-full items-center gap-3 rounded-xl border border-transparent px-3 py-2 text-left transition-all duration-150 hover:border-slate-200 hover:bg-slate-50"
            >
              <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${meta.dot}`} />
              <span className="w-28 text-sm font-semibold text-slate-700 group-hover:text-indigo-700">
                {status}
              </span>
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full ${meta.bar} transition-all duration-300`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="w-16 text-right text-xs font-bold text-slate-700 tabular-nums">
                {count} <span className="font-normal text-slate-400">({pct}%)</span>
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-slate-300 opacity-0 transition group-hover:translate-x-0.5 group-hover:text-indigo-600 group-hover:opacity-100" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
