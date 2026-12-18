import { useState } from 'react';
import { Plus } from 'lucide-react';
import { APPLICATION_STATUSES, STATUS_META } from '../../constants/application';
import { ApplicationCard } from './ApplicationCard';

export function KanbanBoard({
  applications,
  selectedStatus = 'All',
  onSelectApplication,
  onStatusChange,
  onQuickAddInStage,
}) {
  const [dragTargetStatus, setDragTargetStatus] = useState(null);

  if (selectedStatus !== 'All') {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {applications.map((app) => (
          <ApplicationCard
            key={app.id}
            application={app}
            onSelect={onSelectApplication}
            onStatusChange={onStatusChange}
          />
        ))}
      </div>
    );
  }

  const grouped = Object.fromEntries(
    APPLICATION_STATUSES.map((status) => [status, []])
  );
  for (const app of applications) {
    if (grouped[app.status]) {
      grouped[app.status].push(app);
    }
  }

  return (
    <div className="overflow-x-auto pb-4">
      <div className="flex gap-4">
        {APPLICATION_STATUSES.map((status) => {
          const items = grouped[status] || [];
          const meta = STATUS_META[status];
          const isOver = dragTargetStatus === status;

          return (
            <div
              key={status}
              onDragOver={(e) => {
                e.preventDefault();
                if (dragTargetStatus !== status) {
                  setDragTargetStatus(status);
                }
              }}
              onDragLeave={() => setDragTargetStatus(null)}
              onDrop={(e) => {
                e.preventDefault();
                setDragTargetStatus(null);
                const appId = e.dataTransfer.getData('text/plain');
                if (appId) {
                  onStatusChange(appId, status);
                }
              }}
              className={`flex min-h-[460px] w-[295px] shrink-0 flex-col rounded-2xl border border-t-4 bg-slate-100/80 p-3 transition-all duration-150 ${
                meta.columnHeader
              } ${
                isOver
                  ? 'border-indigo-400 bg-indigo-50/70 ring-2 ring-indigo-300/60'
                  : 'border-slate-200/90'
              }`}
            >
              <div className="mb-3 flex items-center justify-between px-1 pt-0.5">
                <div className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${meta.dot}`} />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    {status}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-slate-700 shadow-sm ring-1 ring-slate-200/70 tabular-nums">
                    {items.length}
                  </span>
                  {onQuickAddInStage && (
                    <button
                      type="button"
                      onClick={() => onQuickAddInStage(status)}
                      title={`Add application to ${status}`}
                      aria-label={`Add application to ${status}`}
                      className="rounded-lg p-1 text-slate-500 transition hover:bg-white hover:text-indigo-600 hover:shadow-sm"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-1 flex-col gap-3">
                {items.length === 0 ? (
                  <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300/90 bg-white/40 p-4 text-center">
                    <p className="text-xs font-medium text-slate-400">
                      Drag cards here
                    </p>
                    {onQuickAddInStage && (
                      <button
                        type="button"
                        onClick={() => onQuickAddInStage(status)}
                        className="mt-2 inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 shadow-sm ring-1 ring-slate-200 hover:text-indigo-600"
                      >
                        <Plus className="h-3 w-3" />
                        Add role
                      </button>
                    )}
                  </div>
                ) : (
                  items.map((app) => (
                    <ApplicationCard
                      key={app.id}
                      application={app}
                      onSelect={onSelectApplication}
                      onStatusChange={onStatusChange}
                    />
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
