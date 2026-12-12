// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTableTransferRowClick } from '@/app/analysis/hooks/use-table-transfer-row-click';

type Row = { fieldId: number; name: string };

describe('useTableTransferRowClick', () => {
  it('toggles source selection on row click', () => {
    const { result } = renderHook(() =>
      useTableTransferRowClick<Row, 'fieldId'>({ key: 'fieldId' })
    );

    act(() => result.current.onSourceRowClick({ fieldId: 1, name: 'a' }).onClick());
    expect(result.current.sourceKeys).toEqual([1]);

    act(() => result.current.onSourceRowClick({ fieldId: 1, name: 'a' }).onClick());
    expect(result.current.sourceKeys).toEqual([]);
  });

  it('toggles destine selection independently', () => {
    const { result } = renderHook(() =>
      useTableTransferRowClick<Row, 'fieldId'>({ key: 'fieldId' })
    );

    act(() => result.current.onDestineRowClick({ fieldId: 2, name: 'b' }).onClick());
    expect(result.current.destineKeys).toEqual([2]);
    expect(result.current.sourceKeys).toEqual([]);
  });

  it('respects initial keys from props', () => {
    const { result } = renderHook(() =>
      useTableTransferRowClick<Row, 'fieldId'>({ key: 'fieldId', sourceKeys: [5], destineKeys: [6] })
    );
    expect(result.current.sourceKeys).toEqual([5]);
    expect(result.current.destineKeys).toEqual([6]);
  });
});
