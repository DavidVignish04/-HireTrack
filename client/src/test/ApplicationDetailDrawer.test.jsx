import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ApplicationDetailDrawer } from '../components/applications/ApplicationDetailDrawer';

const SAMPLE_APPLICATION = {
  id: 'app-1',
  company: 'Frigga Cloud',
  roleTitle: 'Software Developer Intern',
  status: 'Interviewing',
  priority: 'High',
  jobType: 'Internship',
  workMode: 'Remote',
  location: 'Bengaluru',
  salaryRange: '₹40,000 / mo',
  source: 'Direct',
  tags: ['MERN', 'React'],
  notes: 'Prepare architecture notes.',
  interviews: [
    {
      id: 'int-1',
      roundName: 'Initial Screen',
      roundType: 'Recruiter Screen',
      scheduledAt: new Date(Date.now() + 86400000).toISOString(),
      durationMinutes: 30,
      format: 'Video',
      status: 'Scheduled',
    },
  ],
  tasks: [{ id: 'task-1', title: 'Review MongoDB schemas', completed: false }],
  statusHistory: [
    {
      id: 'hist-1',
      fromStatus: 'Applied',
      toStatus: 'Interviewing',
      note: 'Shortlisted',
      changedAt: new Date().toISOString(),
    },
  ],
};

describe('ApplicationDetailDrawer', () => {
  it('renders overview, schedules interviews, toggles tasks, and displays timeline', async () => {
    const onAddInterview = vi.fn().mockResolvedValue({});
    const onToggleTask = vi.fn().mockResolvedValue({});
    const onStatusChange = vi.fn();

    render(
      <ApplicationDetailDrawer
        application={SAMPLE_APPLICATION}
        onClose={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onStatusChange={onStatusChange}
        onAddInterview={onAddInterview}
        onUpdateInterview={vi.fn()}
        onDeleteInterview={vi.fn()}
        onAddTask={vi.fn()}
        onToggleTask={onToggleTask}
        onDeleteTask={vi.fn()}
      />
    );

    expect(screen.getByText('Frigga Cloud')).toBeInTheDocument();
    expect(screen.getByText('Prepare architecture notes.')).toBeInTheDocument();

    // Switch to Interviews tab and open schedule form
    fireEvent.click(screen.getByRole('tab', { name: /Interviews \(1\)/i }));
    expect(screen.getByText('Initial Screen')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Schedule Round/i }));
    fireEvent.change(screen.getByPlaceholderText('e.g. Technical Round 1'), {
      target: { value: 'Technical Deep Dive' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save Interview Round' }));

    await waitFor(() => {
      expect(onAddInterview).toHaveBeenCalledWith(
        'app-1',
        expect.objectContaining({
          roundName: 'Technical Deep Dive',
          roundType: 'Technical',
        })
      );
    });

    // Switch to Checklist tab and toggle item
    fireEvent.click(screen.getByRole('tab', { name: /Checklist \(0\/1\)/i }));
    fireEvent.click(screen.getByRole('checkbox'));
    expect(onToggleTask).toHaveBeenCalledWith('app-1', 'task-1', true);

    // Switch to Timeline tab
    fireEvent.click(screen.getByRole('tab', { name: /Timeline \(1\)/i }));
    expect(screen.getByText('Shortlisted')).toBeInTheDocument();
  });
});
