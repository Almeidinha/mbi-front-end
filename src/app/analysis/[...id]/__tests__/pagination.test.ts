import { describe, it, expect } from 'vitest';
import { resolvePaginate } from '@/app/analysis/[...id]/pagination';

describe('resolvePaginate', () => {
  it('keeps the locally saved value for the same analysis', () => {
    expect(resolvePaginate({ code: 3, paginate: false }, { code: 3, paginate: true })).toBe(false);
    expect(resolvePaginate({ code: 3, paginate: true }, { code: 3, paginate: false })).toBe(true);
  });

  it('hydrates from the response for another analysis', () => {
    expect(resolvePaginate({ code: 2, paginate: false }, { code: 3, paginate: true })).toBe(true);
    expect(resolvePaginate(undefined, { code: 3, paginate: true })).toBe(true);
  });

  it('defaults to false when nothing is configured', () => {
    expect(resolvePaginate(undefined, { code: 3 })).toBe(false);
    expect(resolvePaginate({ code: 3 }, { code: 3 })).toBe(false);
  });
});
