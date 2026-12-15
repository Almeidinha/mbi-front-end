import { describe, it, expect } from 'vitest';
import { dedupeLinks } from '@/lib/helpers/links';

const link = (a: [string, string], b: [string, string]) => ({
  endpoints: [{ id: a[0], fieldId: a[1] }, { id: b[0], fieldId: b[1] }],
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
