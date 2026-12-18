import { describe, expect, it } from 'vitest';
import { getDeadlineUrgency } from '../utils/dateUtils';

describe('getDeadlineUrgency', () => {
  it('returns null when no deadline is set', () => {
    expect(getDeadlineUrgency(null)).toBeNull();
  });

  it('flags past dates as overdue', () => {
    const yesterday = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();
    const result = getDeadlineUrgency(yesterday);
    expect(result.label).toContain('overdue');
    expect(result.isUrgent).toBe(true);
  });

  it('flags today as Due today', () => {
    const today = new Date().toISOString();
    const result = getDeadlineUrgency(today);
    expect(result.label).toBe('Due today');
    expect(result.isUrgent).toBe(true);
  });

  it('flags deadlines within 3 days as urgent', () => {
    const inTwoDays = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString();
    const result = getDeadlineUrgency(inTwoDays);
    expect(result.label).toBe('Due in 2d');
    expect(result.isUrgent).toBe(true);
  });
});
