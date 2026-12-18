import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Briefcase, Plus } from 'lucide-react';
import { listApplications } from '../api/applicationApi';
import { ApplicationsTable } from '../components/applications/ApplicationsTable';
import { FilterBar } from '../components/applications/FilterBar';
import { KanbanBoard } from '../components/applications/KanbanBoard';
import { EmptyState } from '../components/common/EmptyState';
import { Spinner } from '../components/common/Spinner';
import { useToast } from '../components/common/Toast';
import { APPLICATION_STATUSES } from '../constants/application';
import { exportApplicationsToCsv } from '../utils/csvExport';

const DEFAULT_FILTERS = {
  search: '',
  status: 'All',
  priority: 'All',
  workMode: 'All',
  sortBy: 'updatedAt',
  sortOrder: 'desc',
};

export function ApplicationsPage({
  refreshTrigger,
  onQuickAdd,
  onSelectApplication,
  onStatusChange,
  onDeleteApplication,
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { notify } = useToast();

  const initialStatus = searchParams.get('status');
  const validInitialStatus = APPLICATION_STATUSES.includes(initialStatus)
    ? initialStatus
    : 'All';

  const [filters, setFilters] = useState({
    ...DEFAULT_FILTERS,
    status: validInitialStatus,
  });
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [viewMode, setViewMode] = useState(
    validInitialStatus !== 'All' ? 'table' : 'board'
  );
  const [applications, setApplications] = useState([]);
  const [allForCounts, setAllForCounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 180);
    return () => clearTimeout(timer);
  }, [filters.search]);

  useEffect(() => {
    const urlStatus = searchParams.get('status');
    if (urlStatus && APPLICATION_STATUSES.includes(urlStatus)) {
      setFilters((prev) => ({ ...prev, status: urlStatus }));
    }
  }, [searchParams]);

  const loadApplications = useCallback(async () => {
    try {
      setError('');
      const [filteredData, allData] = await Promise.all([
        listApplications({
          ...filters,
          search: debouncedSearch,
        }),
        listApplications({
          search: debouncedSearch,
          priority: filters.priority,
          workMode: filters.workMode,
        }),
      ]);
      setApplications(filteredData.applications || []);
      setAllForCounts(allData.applications || []);
    } catch (err) {
      setError(err.message || 'Unable to load applications.');
    } finally {
      setLoading(false);
    }
  }, [filters, debouncedSearch]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications, refreshTrigger]);

  const stageCounts = useMemo(() => {
    const counts = { All: allForCounts.length };
    for (const status of APPLICATION_STATUSES) counts[status] = 0;
    for (const app of allForCounts) {
      if (counts[app.status] !== undefined) counts[app.status] += 1;
    }
    return counts;
  }, [allForCounts]);

  const handleChangeFilter = (key, value) => {
    if (key === 'sort') {
      setFilters((prev) => ({
        ...prev,
        sortBy: value.sortBy,
        sortOrder: value.sortOrder,
      }));
      return;
    }

    if (key === 'status') {
      if (value === 'All') {
        searchParams.delete('status');
      } else {
        searchParams.set('status', value);
      }
      setSearchParams(searchParams, { replace: true });
    }

    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    searchParams.delete('status');
    setSearchParams(searchParams, { replace: true });
  };

  const handleOptimisticStatusChange = async (applicationId, newStatus) => {
    const previous = applications;
    setApplications((prev) =>
      prev.map((app) =>
        app.id === applicationId ? { ...app, status: newStatus } : app
      )
    );
    try {
      await onStatusChange(applicationId, newStatus);
    } catch {
      setApplications(previous);
    }
  };

  const handleExportCsv = () => {
    exportApplicationsToCsv(applications);
    notify(`Exported ${applications.length} applications to CSV.`, 'info');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Job Applications
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track opportunities across stages, filter by priority, and manage interview prep.
          </p>
        </div>

        <button type="button" onClick={() => onQuickAdd()} className="btn-primary">
          <Plus className="h-4 w-4" />
          New Application
        </button>
      </div>

      <FilterBar
        filters={filters}
        onChangeFilter={handleChangeFilter}
        onResetFilters={handleResetFilters}
        viewMode={viewMode}
        onChangeViewMode={setViewMode}
        onExportCsv={handleExportCsv}
        totalCount={applications.length}
        stageCounts={stageCounts}
      />

      {loading ? (
        <div className="py-16">
          <Spinner size="lg" label="Loading applications..." />
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
          <p className="font-semibold">Error loading applications</p>
          <p className="mt-1">{error}</p>
        </div>
      ) : applications.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No matching applications found"
          description="Try clearing active filters or add a new job opportunity to get started."
          action={
            <button type="button" onClick={() => onQuickAdd()} className="btn-primary">
              <Plus className="h-4 w-4" />
              Add Application
            </button>
          }
        />
      ) : viewMode === 'board' ? (
        <KanbanBoard
          applications={applications}
          selectedStatus={filters.status}
          onSelectApplication={onSelectApplication}
          onStatusChange={handleOptimisticStatusChange}
          onQuickAddInStage={(stage) => onQuickAdd(stage)}
        />
      ) : (
        <ApplicationsTable
          applications={applications}
          onSelectApplication={onSelectApplication}
          onStatusChange={handleOptimisticStatusChange}
          onDeleteApplication={onDeleteApplication}
        />
      )}
    </div>
  );
}
