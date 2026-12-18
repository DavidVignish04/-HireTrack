import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, CalendarClock, Kanban, Plus } from 'lucide-react';
import { fetchDashboardSummary } from '../api/dashboardApi';
import { EmptyState } from '../components/common/EmptyState';
import { Spinner } from '../components/common/Spinner';
import { KpiCards } from '../components/dashboard/KpiCards';
import { PipelineChart } from '../components/dashboard/PipelineChart';
import { UpcomingFeed } from '../components/dashboard/UpcomingFeed';
import { useAuth } from '../context/AuthContext';

export function DashboardPage({ refreshTrigger, onQuickAdd, onOpenApplicationById }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSummary = useCallback(async () => {
    try {
      setError('');
      const data = await fetchDashboardSummary();
      setSummary(data);
    } catch (err) {
      setError(err.message || 'Unable to load dashboard summary.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSummary();
  }, [loadSummary, refreshTrigger]);

  if (loading) {
    return (
      <div className="py-20">
        <Spinner size="lg" label="Loading dashboard metrics..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
        <p className="font-semibold">Failed to load dashboard</p>
        <p className="mt-1">{error}</p>
        <button
          type="button"
          onClick={loadSummary}
          className="mt-3 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  const metrics = summary?.metrics || {
    totalApplications: 0,
    activePipelineCount: 0,
    upcomingInterviewsCount: 0,
    deadlinesWithin7Days: 0,
    offersCount: 0,
    responseRate: 0,
    openTasksCount: 0,
  };

  return (
    <div className="space-y-6">
      <div className="card-surface flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-white via-white to-indigo-50/60 p-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Welcome back, {user?.name?.split(' ')[0] || 'Candidate'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {user?.targetRole
              ? `Tracking opportunities for ${user.targetRole}`
              : 'Here is a live overview of your recruitment progress.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/applications')}
            className="btn-secondary text-xs sm:text-sm"
          >
            <Kanban className="h-4 w-4 text-indigo-600" />
            Pipeline Board
          </button>
          <button
            type="button"
            onClick={() => navigate('/schedule')}
            className="btn-secondary text-xs sm:text-sm"
          >
            <CalendarClock className="h-4 w-4 text-sky-600" />
            Schedule
          </button>
          <button type="button" onClick={onQuickAdd} className="btn-primary text-xs sm:text-sm">
            <Plus className="h-4 w-4" />
            Add Application
          </button>
        </div>
      </div>

      <KpiCards
        metrics={metrics}
        nextInterview={summary?.upcomingInterviews?.[0]}
        onNavigate={(to) => navigate(to)}
      />

      {metrics.totalApplications === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="Your job pipeline is empty"
          description="Add your first job application to track stages, schedule interview rounds, and monitor upcoming deadlines."
          action={
            <button type="button" onClick={onQuickAdd} className="btn-primary">
              <Plus className="h-4 w-4" />
              Create First Application
            </button>
          }
        />
      ) : (
        <>
          <PipelineChart
            statusCounts={summary.statusCounts}
            totalApplications={metrics.totalApplications}
            onSelectStatus={(status) =>
              navigate(`/applications?status=${encodeURIComponent(status)}`)
            }
          />

          <UpcomingFeed
            upcomingInterviews={summary.upcomingInterviews || []}
            upcomingDeadlines={summary.upcomingDeadlines || []}
            recentActivity={summary.recentActivity || []}
            onOpenApplication={onOpenApplicationById}
            onViewSchedule={() => navigate('/schedule')}
          />
        </>
      )}
    </div>
  );
}
