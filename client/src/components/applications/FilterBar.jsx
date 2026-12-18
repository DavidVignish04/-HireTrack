import { Download, Kanban, Search, Table2, X } from 'lucide-react';
import {
  APPLICATION_STATUSES,
  PRIORITIES,
  STATUS_META,
  WORK_MODES,
} from '../../constants/application';

export function FilterBar({
  filters,
  onChangeFilter,
  onResetFilters,
  viewMode,
  onChangeViewMode,
  onExportCsv,
  totalCount,
  stageCounts = null,
}) {
  const hasActiveFilters =
    Boolean(filters.search) ||
    filters.status !== 'All' ||
    filters.priority !== 'All' ||
    filters.workMode !== 'All';

  return (
    <div className="card-surface p-4 sm:p-5 space-y-4">
      {/* Search + secondary filters */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={filters.search}
            onChange={(e) => onChangeFilter('search', e.target.value)}
            placeholder="Search company, role, location, or tags..."
            aria-label="Search applications"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by priority"
            value={filters.priority}
            onChange={(e) => onChangeFilter('priority', e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 focus:border-indigo-500 focus:outline-none"
          >
            <option value="All">All Priorities</option>
            {PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {priority} Priority
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by work mode"
            value={filters.workMode}
            onChange={(e) => onChangeFilter('workMode', e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 focus:border-indigo-500 focus:outline-none"
          >
            <option value="All">All Work Modes</option>
            {WORK_MODES.map((mode) => (
              <option key={mode} value={mode}>
                {mode}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort applications"
            value={`${filters.sortBy}:${filters.sortOrder}`}
            onChange={(e) => {
              const [sortBy, sortOrder] = e.target.value.split(':');
              onChangeFilter('sort', { sortBy, sortOrder });
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 focus:border-indigo-500 focus:outline-none"
          >
            <option value="updatedAt:desc">Recently Updated</option>
            <option value="deadline:asc">Nearest Deadline</option>
            <option value="appliedDate:desc">Newest Applied</option>
            <option value="company:asc">Company (A–Z)</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="btn-secondary px-3 py-2 text-xs"
            >
              <X className="h-3.5 w-3.5" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Stage Filter Pill Tabs */}
      <div
        role="tablist"
        aria-label="Filter applications by stage"
        className="flex items-center gap-1.5 overflow-x-auto pb-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={filters.status === 'All'}
          onClick={() => onChangeFilter('status', 'All')}
          className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all duration-150 ${
            filters.status === 'All'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'bg-slate-100/90 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
          }`}
        >
          <span>All Stages</span>
          {stageCounts && (
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                filters.status === 'All'
                  ? 'bg-white/20 text-white'
                  : 'bg-white text-slate-700'
              }`}
            >
              {stageCounts.All ?? totalCount}
            </span>
          )}
        </button>

        {APPLICATION_STATUSES.map((status) => {
          const isActive = filters.status === status;
          const meta = STATUS_META[status];
          const count = stageCounts?.[status];
          return (
            <button
              key={status}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChangeFilter('status', status)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all duration-150 ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/25'
                  : 'bg-slate-100/80 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${isActive ? 'bg-white' : meta.dot}`}
              />
              <span>{status}</span>
              {count !== undefined && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-white text-slate-700'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Results count + Export + View Mode Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <p className="text-xs font-medium text-slate-500">
          Showing{' '}
          <span className="font-bold text-slate-900 tabular-nums">{totalCount}</span>{' '}
          {totalCount === 1 ? 'application' : 'applications'}
          {filters.status !== 'All' ? ` in ${filters.status}` : ''}
        </p>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onExportCsv}
            disabled={totalCount === 0}
            className="btn-secondary px-3 py-1.5 text-xs"
          >
            <Download className="h-3.5 w-3.5 text-slate-500" />
            Export CSV
          </button>

          <div className="segmented-tabs" role="tablist" aria-label="View layout">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'board'}
              onClick={() => onChangeViewMode('board')}
              className={`segmented-tab ${
                viewMode === 'board' ? 'segmented-tab-active' : 'segmented-tab-idle'
              }`}
            >
              <Kanban className="h-3.5 w-3.5" />
              Board
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'table'}
              onClick={() => onChangeViewMode('table')}
              className={`segmented-tab ${
                viewMode === 'table' ? 'segmented-tab-active' : 'segmented-tab-idle'
              }`}
            >
              <Table2 className="h-3.5 w-3.5" />
              Table
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
