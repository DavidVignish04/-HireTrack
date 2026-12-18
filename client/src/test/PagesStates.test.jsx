import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DashboardPage } from '../pages/DashboardPage';
import { SchedulePage } from '../pages/SchedulePage';

const mockFetchDashboardSummary = vi.fn();

vi.mock('../api/dashboardApi', () => ({
  fetchDashboardSummary: () => mockFetchDashboardSummary(),
}));

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 'u1', name: 'David Vignish', targetRole: 'Software Developer Intern' },
  }),
}));

describe('DashboardPage & SchedulePage states', () => {
  beforeEach(() => {
    mockFetchDashboardSummary.mockReset();
  });

  it('renders error retry and empty pipeline state on DashboardPage', async () => {
    mockFetchDashboardSummary.mockRejectedValueOnce(new Error('Network error'));

    render(
      <MemoryRouter>
        <DashboardPage refreshTrigger={0} onQuickAdd={vi.fn()} onOpenApplicationById={vi.fn()} />
      </MemoryRouter>
    );

    expect(screen.getByText(/Loading dashboard metrics/i)).toBeInTheDocument();
    expect(await screen.findByText('Failed to load dashboard')).toBeInTheDocument();
    expect(screen.getByText('Network error')).toBeInTheDocument();

    mockFetchDashboardSummary.mockResolvedValueOnce({
      metrics: {
        totalApplications: 0,
        activePipelineCount: 0,
        upcomingInterviewsCount: 0,
        deadlinesWithin7Days: 0,
        offersCount: 0,
        responseRate: 0,
        openTasksCount: 0,
      },
      statusCounts: {},
      upcomingInterviews: [],
      upcomingDeadlines: [],
      recentActivity: [],
    });

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByText('Your job pipeline is empty')).toBeInTheDocument();
  });

  it('renders SchedulePage agenda tabs and triggers complete interview action', async () => {
    const onCompleteInterview = vi.fn();
    mockFetchDashboardSummary.mockResolvedValueOnce({
      upcomingInterviews: [
        {
          id: 'int-1',
          applicationId: 'app-1',
          company: 'Frigga Cloud',
          roleTitle: 'Software Developer Intern',
          roundName: 'Technical Architecture Review',
          roundType: 'Technical',
          scheduledAt: new Date(Date.now() + 86400000).toISOString(),
          durationMinutes: 45,
          format: 'Video',
          prepNotes: 'Review aggregation pipeline',
        },
      ],
      upcomingDeadlines: [
        {
          applicationId: 'app-2',
          company: 'Stripe',
          roleTitle: 'Backend Intern',
          status: 'Assessment',
          priority: 'High',
          deadline: new Date(Date.now() + 2 * 86400000).toISOString(),
        },
      ],
      pastInterviews: [
        {
          id: 'int-0',
          applicationId: 'app-1',
          company: 'Frigga Cloud',
          roleTitle: 'Software Developer Intern',
          roundName: 'Initial Screen',
          roundType: 'Recruiter Screen',
          status: 'Completed',
          scheduledAt: new Date(Date.now() - 86400000).toISOString(),
        },
      ],
    });

    render(
      <MemoryRouter>
        <SchedulePage
          refreshTrigger={0}
          onOpenApplicationById={vi.fn()}
          onCompleteInterview={onCompleteInterview}
        />
      </MemoryRouter>
    );

    expect(await screen.findByText('Technical Architecture Review')).toBeInTheDocument();
    expect(screen.getByText('Stripe')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Mark Completed/i }));
    expect(onCompleteInterview).toHaveBeenCalledWith('app-1', 'int-1');

    fireEvent.click(screen.getByRole('tab', { name: /Past History \(1\)/i }));
    await waitFor(() => {
      expect(screen.getByText(/Frigga Cloud — Initial Screen/i)).toBeInTheDocument();
    });
  });
});
