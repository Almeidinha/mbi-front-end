import { describe, it, expect } from 'vitest';
import { isTotalRow } from '@/lib/helpers/table-rows';

describe('isTotalRow', () => {
  it('is true when any cell carries the totGrl marker', () => {
    expect(isTotalRow({
      key: '0',
      ProductName: { className: 'totGrl', value: null },
      SalesAmount: { className: 'totGrl propCel1', value: '103.385.279' },
    })).toBe(true);
  });

  it('is false for ordinary data rows', () => {
    expect(isTotalRow({
      key: '1',
      ProductName: { className: 'vlrMet1 propCel0', value: 'Widget' },
      SalesAmount: { className: 'vlrMet1 propCel1', value: '10' },
    })).toBe(false);
  });

  it('is false when only a non-first cell carries totGrl (detail row with totalized column)', () => {
    expect(isTotalRow({
      key: '1',
      ProductName: { className: 'vlrMet1 propCel0', value: 'Widget' },
      SalesAmount: { className: 'totGrl', value: '10' },
    })).toBe(false);
  });

  it('ignores the synthetic key field', () => {
    expect(isTotalRow({ key: 'totGrl' })).toBe(false);
  });
});
