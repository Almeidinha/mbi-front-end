import { describe, it, expect } from 'vitest';
import {
  isNil,
  isDefined,
  defaultTo,
  isEmpty,
  is,
  toArray,
  safeArray,
  chunkArray,
  chunks,
  getIdFromParameters,
  sanitizeHtml,
} from '@/lib/helpers/safe-navigation';

describe('isNil / isDefined', () => {
  it('treats null and undefined as nil', () => {
    expect(isNil(null)).toBe(true);
    expect(isNil(undefined)).toBe(true);
    expect(isNil(0)).toBe(false);
    expect(isNil('')).toBe(false);
  });

  it('isDefined is the inverse of isNil', () => {
    expect(isDefined(0)).toBe(true);
    expect(isDefined(false)).toBe(true);
    expect(isDefined(null)).toBe(false);
    expect(isDefined(undefined)).toBe(false);
  });
});

describe('defaultTo', () => {
  it('returns the value when defined', () => {
    expect(defaultTo(0, 10)).toBe(0);
    expect(defaultTo('a', 'b')).toBe('a');
  });

  it('returns the fallback when nil', () => {
    expect(defaultTo(undefined, 10)).toBe(10);
    expect(defaultTo(null, 'b')).toBe('b');
  });
});

describe('isEmpty', () => {
  it('detects empty length-bearing values', () => {
    expect(isEmpty([])).toBe(true);
    expect(isEmpty('')).toBe(true);
    expect(isEmpty([1])).toBe(false);
    expect(isEmpty('x')).toBe(false);
  });
});

describe('is (tri-state)', () => {
  it('returns false for undefined', () => {
    expect(is(undefined)).toBe(false);
  });
  it('returns the boolean when defined', () => {
    expect(is(true)).toBe(true);
    expect(is(false)).toBe(false);
  });
});

describe('toArray / safeArray', () => {
  it('toArray wraps single values', () => {
    expect(toArray(1)).toEqual([1]);
    expect(toArray([1, 2])).toEqual([1, 2]);
    expect(toArray(undefined)).toEqual([]);
    expect(toArray(null)).toEqual([]);
  });

  it('safeArray falls back to empty array', () => {
    expect(safeArray(undefined)).toEqual([]);
    expect(safeArray(null)).toEqual([]);
    expect(safeArray([1])).toEqual([1]);
  });
});

describe('chunkArray / chunks', () => {
  it('chunkArray splits into chunks', () => {
    expect(chunkArray([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    expect(chunkArray([], 3)).toEqual([]);
  });

  it('chunks yields the same grouping', () => {
    expect(Array.from(chunks([1, 2, 3, 4, 5], 2))).toEqual([[1, 2], [3, 4], [5]]);
  });
});

describe('getIdFromParameters', () => {
  it('parses a numeric string param', () => {
    expect(getIdFromParameters({ id: '123' }, 'id')).toBe(123);
  });

  it('takes the first item of an array param', () => {
    expect(getIdFromParameters({ id: ['5', 'extra'] }, 'id')).toBe(5);
  });

  it('returns undefined for non-numeric or missing params', () => {
    expect(getIdFromParameters({ id: 'abc' }, 'id')).toBeUndefined();
    expect(getIdFromParameters({}, 'id')).toBeUndefined();
    expect(getIdFromParameters({ id: undefined }, 'id')).toBeUndefined();
  });
});

describe('sanitizeHtml', () => {
  it('removes script tags and their contents', () => {
    const out = sanitizeHtml('<div>ok</div><script>alert(1)</script>');
    expect(out).not.toContain('<script');
    expect(out).not.toContain('alert(1)');
    expect(out).toContain('<div>ok</div>');
  });

  it('removes on* event attributes', () => {
    const out = sanitizeHtml('<img src="x" onerror="alert(1)">');
    expect(out).not.toContain('onerror');
  });

  it('removes javascript: URLs', () => {
    const out = sanitizeHtml('<a href="javascript:alert(1)">x</a>');
    expect(out).not.toContain('javascript:');
  });

  it('keeps span data attributes used for cell coloring', () => {
    const html = `<span data-code-indicator='1' data-dimension-value='0101001' data-code-col='1'>0101001</span>`;
    expect(sanitizeHtml(html)).toBe(html);
  });

  it('strips event handlers but keeps data attributes', () => {
    const out = sanitizeHtml(`<span data-x='1' onclick="evil()">v</span>`);
    expect(out).toContain("data-x='1'");
    expect(out).not.toContain('onclick');
  });
});
