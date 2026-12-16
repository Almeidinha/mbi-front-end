import { describe, it, expect } from 'vitest';
import { dedupeLinks, includeBridgeTables } from '@/lib/helpers/links';

const link = (a: [string, string], b: [string, string]) => ({
  endpoints: [{ id: a[0], fieldId: a[1] }, { id: b[0], fieldId: b[1] }],
});

describe('includeBridgeTables', () => {
  it('includes the bridge table connecting two used tables', () => {
    const included = includeBridgeTables(new Set(['product', 'category']), [
      link(['product', 'pk'], ['subcat', 'fk']),
      link(['category', 'pk'], ['subcat', 'fk']),
    ]);
    expect(included).toEqual(new Set(['product', 'category', 'subcat']));
  });

  it('adds nothing when used tables are directly linked', () => {
    const included = includeBridgeTables(new Set(['a', 'b']), [link(['a', 'x'], ['b', 'y'])]);
    expect(included).toEqual(new Set(['a', 'b']));
  });

  it('keeps used tables when no path exists', () => {
    const included = includeBridgeTables(new Set(['a', 'b']), []);
    expect(included).toEqual(new Set(['a', 'b']));
  });
});

describe('dedupeLinks', () => {
  it('keeps links that share an endpoint (star schema)', () => {
    const links = [
      link(['dim', 'pk'], ['factA', 'fk']),
      link(['dim', 'pk'], ['factB', 'fk']),
      link(['dim', 'pk'], ['factC', 'fk']),
    ];
    expect(dedupeLinks(links)).toHaveLength(3);
  });

  it('removes exact duplicates regardless of endpoint order', () => {
    const links = [
      link(['dim', 'pk'], ['fact', 'fk']),
      link(['fact', 'fk'], ['dim', 'pk']),
    ];
    expect(dedupeLinks(links)).toHaveLength(1);
  });

  it('keeps distinct links untouched', () => {
    const links = [
      link(['a', 'x'], ['b', 'y']),
      link(['a', 'x2'], ['b', 'y2']),
    ];
    expect(dedupeLinks(links)).toHaveLength(2);
  });
});
