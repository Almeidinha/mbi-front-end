import { describe, it, expect } from 'vitest';
import { calcTableXY } from '@/ERDEngine/hooks/table-model';
import { getTableId } from '@/ERDEngine/hooks/table-model';
import { TableDict } from '@/ERDEngine/types';
import { tableWidth, tableMarginLeft } from '@/ERDEngine/config/settings';

const box = { x: -70, y: -35 };

const mk = (x: number, y: number): TableDict => ({ id: `${x}`, x, y, fields: [], theme: '', name: '' } as any);

describe('calcTableXY', () => {
  it('places the first table at the box origin offset', () => {
    const [x, y] = calcTableXY(box, [], 0);
    expect(x).toBe(box.x + 196 + 72);
    expect(y).toBe(box.y + 72);
  });

  it('lays successive tables out to the right', () => {
    const tables: TableDict[] = [];
    const positions: [number, number][] = [];
    for (let i = 0; i < 3; i++) {
      const [x, y] = calcTableXY(box, tables, 0);
      positions.push([x, y]);
      tables.push(mk(x, y));
    }

    expect(positions[1][0]).toBe(positions[0][0] + tableWidth + tableMarginLeft);
    expect(positions[2][0]).toBe(positions[1][0] + tableWidth + tableMarginLeft);
    expect(positions[1][1]).toBe(positions[0][1]);
    // all distinct
    expect(new Set(positions.map((p) => p.join(','))).size).toBe(3);
  });
});

describe('getTableId', () => {
  it('uses uid when present', () => {
    expect(getTableId({ uid: 'uuid-1', tableName: 'users' })).toBe('uuid-1');
  });
  it('falls back to tableName when uid is missing', () => {
    expect(getTableId({ uid: undefined, tableName: 'users' })).toBe('users');
  });
});
