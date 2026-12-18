import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { KpiCards } from '../components/dashboard/KpiCards';
import { PipelineChart } from '../components/dashboard/PipelineChart';

describe('Dashboard components', () => {
  it('renders KPI cards and allows clicking a pipeline stage to filter', () => {
    const onSelectStatus = vi.fn();
    const metrics = {
      totalApplications: 7,
      activePipelineCount: 5,
      upcomingInterviewsCount: 3,
      deadlinesWithin7Days: 2,
      offersCount: 1,
      responseRate: 67,
      openTasksCount: 4,
    };

    render(
      <div>
        <KpiCards
          metrics={metrics}
          nextInterview={{ company: 'Frigga Cloud', roundType: 'Technical' }}
        />
        <PipelineChart
          statusCounts={{
            Saved: 1,
            Applied: 2,
            Assessment: 1,
            Interviewing: 2,
            Offer: 1,
            Rejected: 0,
            Withdrawn: 0,
          }}
          totalApplications={7}
          onSelectStatus={onSelectStatus}
        />
      </div>
    );

    expect(screen.getByText('Total Applications')).toBeInTheDocument();
    expect(screen.getByText('Next: Frigga Cloud (Technical)')).toBeInTheDocument();
    expect(screen.getByText('67% progressed past applied')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Interviewing/i }));
    expect(onSelectStatus).toHaveBeenCalledWith('Interviewing');
  });
});
