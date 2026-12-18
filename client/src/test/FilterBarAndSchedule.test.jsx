import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FilterBar } from '../components/applications/FilterBar';

describe('FilterBar stage and layout tabs', () => {
  it('supports clicking stage filter tabs and toggling board/table view tabs', () => {
    const onChangeFilter = vi.fn();
    const onChangeViewMode = vi.fn();

    render(
      <FilterBar
        filters={{
          search: '',
          status: 'All',
          priority: 'All',
          workMode: 'All',
          sortBy: 'updatedAt',
          sortOrder: 'desc',
        }}
        onChangeFilter={onChangeFilter}
        onResetFilters={vi.fn()}
        viewMode="board"
        onChangeViewMode={onChangeViewMode}
        onExportCsv={vi.fn()}
        totalCount={7}
        stageCounts={{
          All: 7,
          Saved: 1,
          Applied: 1,
          Assessment: 1,
          Interviewing: 2,
          Offer: 1,
          Rejected: 1,
          Withdrawn: 0,
        }}
      />
    );

    fireEvent.click(screen.getByRole('tab', { name: /Interviewing/i }));
    expect(onChangeFilter).toHaveBeenCalledWith('status', 'Interviewing');

    fireEvent.click(screen.getByRole('tab', { name: /Table/i }));
    expect(onChangeViewMode).toHaveBeenCalledWith('table');
  });
});
