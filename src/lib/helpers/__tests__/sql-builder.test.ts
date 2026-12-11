import { describe, it, expect } from 'vitest';
import {
  isSafeIdentifier,
  escapeSqlIdentifier,
  buildFromClause,
  buildSelectClause,
  buildWhereClauseWithTables,
} from '@/lib/helpers/sql-builder';
import { AggregationType, FieldType, LinkDict } from '@/ERDEngine/types';

describe('isSafeIdentifier', () => {
  it('accepts alphanumeric identifiers starting with a letter or underscore', () => {
    expect(isSafeIdentifier('users')).toBe(true);
    expect(isSafeIdentifier('_private')).toBe(true);
    expect(isSafeIdentifier('col_1')).toBe(true);
  });

  it('rejects identifiers with special characters or leading digits', () => {
    expect(isSafeIdentifier('1table')).toBe(false);
    expect(isSafeIdentifier('drop table')).toBe(false);
    expect(isSafeIdentifier('a;b')).toBe(false);
    expect(isSafeIdentifier("a'b")).toBe(false);
    expect(isSafeIdentifier('')).toBe(false);
  });
});

describe('escapeSqlIdentifier', () => {
  it('returns safe identifiers unchanged', () => {
    expect(escapeSqlIdentifier('users')).toBe('users');
  });

  it('throws on unsafe identifiers', () => {
    expect(() => escapeSqlIdentifier('users; DROP TABLE x')).toThrow(/Unsafe SQL identifier/);
  });
});

describe('buildFromClause', () => {
  it('aliases each table by its own name', () => {
    expect(buildFromClause([{ name: 'users' }, { name: 'orders' }])).toBe(
      'FROM users users, orders orders'
    );
  });

  it('throws when a table name is unsafe', () => {
    expect(() => buildFromClause([{ name: 'bad name' }])).toThrow();
  });
});

describe('buildSelectClause', () => {
  it('builds a SELECT with table.field aliased by nickname', () => {
    const fields = [
      { tableName: 'users', name: 'id', nickname: 'user_id', aggregationType: AggregationType.EMPTY },
      { tableName: 'orders', name: 'total', nickname: 'order_total', aggregationType: AggregationType.SUM },
    ] as unknown as FieldType[];

    expect(buildSelectClause(fields)).toBe(
      'SELECT users.id user_id, orders.total order_total'
    );
  });

  it('throws when a field name is unsafe', () => {
    const fields = [
      { tableName: 'users', name: 'id) ; drop', nickname: 'x', aggregationType: AggregationType.EMPTY },
    ] as unknown as FieldType[];
    expect(() => buildSelectClause(fields)).toThrow();
  });
});

describe('buildWhereClauseWithTables', () => {
  const tableList = [
    {
      id: 't1',
      name: 'users',
      fields: [{ id: 'f1', name: 'id' }],
    },
    {
      id: 't2',
      name: 'orders',
      fields: [{ id: 'f2', name: 'user_id' }],
    },
  ];

  it('produces a tautology when there are no links', () => {
    expect(buildWhereClauseWithTables([], tableList)).toBe('WHERE 1 = 1');
  });

  it('joins link endpoints with equality', () => {
    const links = [
      { id: 'l1', name: 'rel', endpoints: [{ id: 't1', fieldId: 'f1' }, { id: 't2', fieldId: 'f2' }] },
    ] as LinkDict[];

    expect(buildWhereClauseWithTables(links, tableList)).toBe(
      'WHERE users.id = orders.user_id'
    );
  });

  it('joins multiple links with AND', () => {
    const links = [
      { id: 'l1', name: 'r1', endpoints: [{ id: 't1', fieldId: 'f1' }, { id: 't2', fieldId: 'f2' }] },
      { id: 'l2', name: 'r2', endpoints: [{ id: 't2', fieldId: 'f2' }, { id: 't1', fieldId: 'f1' }] },
    ] as LinkDict[];

    const out = buildWhereClauseWithTables(links, tableList);
    expect(out).toBe('WHERE users.id = orders.user_id AND orders.user_id = users.id');
  });
});
