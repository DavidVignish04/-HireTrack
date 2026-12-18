import { afterEach, describe, expect, it, vi } from 'vitest';
import { exportApplicationsToCsv } from '../utils/csvExport';

describe('exportApplicationsToCsv', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('escapes formula prefixes, quotes, and commas and triggers CSV download', async () => {
    let capturedBlob = null;
    const createObjectURL = vi.fn((blob) => {
      capturedBlob = blob;
      return 'blob:mock-url';
    });
    const revokeObjectURL = vi.fn();

    globalThis.URL.createObjectURL = createObjectURL;
    globalThis.URL.revokeObjectURL = revokeObjectURL;

    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    exportApplicationsToCsv([
      {
        company: '=EVIL("formula")',
        roleTitle: 'Engineer, "Full Stack"',
        status: 'Applied',
        priority: 'High',
        jobType: 'Full-time',
        workMode: 'Remote',
        location: 'Bengaluru, IN',
        salaryRange: '15 LPA',
        appliedDate: '2026-12-10T12:00:00.000Z',
        deadline: null,
        interviews: [{ id: '1' }],
        source: 'Referral',
        jobUrl: 'https://example.com',
      },
    ]);

    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock-url');

    const text = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsText(capturedBlob);
    });
    expect(text).toContain('Company,Role Title,Status,Priority');
    expect(text).toContain('"\'=EVIL(""formula"")"');
    expect(text).toContain('"Engineer, ""Full Stack"""');
    expect(text).toContain('"Bengaluru, IN"');
  });
});
