import { describe, it, expect } from 'vitest';
import { getReportLimitHint, handleErrorMessage } from '@/lib/helpers/errorhandling';

const axiosErr = (data: unknown) =>
  ({ isAxiosError: true, response: { data }, message: 'Request failed with status code 413' }) as any;

describe('handleErrorMessage', () => {
  it('reads error and code from the backend body', () => {
    expect(handleErrorMessage(axiosErr({ error: 'Report resource limit exceeded', code: 'REPORT_DIMENSION_LIMIT' })))
      .toBe('Report resource limit exceeded (REPORT_DIMENSION_LIMIT)');
  });

  it('falls back to the axios message for non-axios errors', () => {
    expect(handleErrorMessage(new Error('boom'))).toBe('Unknown error');
  });
});

describe('getReportLimitHint', () => {
  it('returns a hint for reporting limit codes', () => {
    expect(getReportLimitHint(axiosErr({ code: 'REPORT_DIMENSION_LIMIT' }))).toMatch(/too large/i);
    expect(getReportLimitHint(axiosErr({ code: 'REPORT_ROW_LIMIT' }))).toMatch(/too large/i);
  });

  it('returns undefined for unknown codes or non-axios errors', () => {
    expect(getReportLimitHint(axiosErr({ code: 'SOMETHING_ELSE' }))).toBeUndefined();
    expect(getReportLimitHint(new Error('x'))).toBeUndefined();
  });
});
