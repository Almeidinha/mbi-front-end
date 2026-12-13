// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useWizardUI, useWizardTables, useWizardStore } from '@/wizard/store/wizardStore';
import { useAnalysisIndicator, useAnalysisStore } from '@/analysis/store/analysisStore';

beforeEach(() => {
  useWizardStore.setState({ currentStep: 0, tableDict: {} as any, connection: undefined });
  useAnalysisStore.setState({ indicator: undefined });
});

// These render tests guard against the Zustand v5 pitfall where a selector
// returning a new object each call triggers "getSnapshot should be cached"
// and an infinite render loop.
describe('selector hooks (no infinite loop)', () => {
  it('useWizardUI renders and reflects store updates', () => {
    const { result } = renderHook(() => useWizardUI());
    expect(result.current.currentStep).toBe(0);

    act(() => result.current.setCurrentStep(3));
    expect(result.current.currentStep).toBe(3);
  });

  it('useWizardTables derives tableList from tableDict', () => {
    const { result } = renderHook(() => useWizardTables());
    expect(result.current.tableList).toEqual([]);

    act(() => useWizardStore.getState().setTableDict({ t1: { id: 't1', name: 'users' } } as any));
    expect(result.current.tableList).toEqual([{ id: 't1', name: 'users' }]);
  });

  it('useAnalysisIndicator renders and reflects updates', () => {
    const { result } = renderHook(() => useAnalysisIndicator());
    expect(result.current.indicator).toBeUndefined();

    act(() => result.current.setIndicator({ code: 1, name: 'x' } as any));
    expect(result.current.indicator).toEqual({ code: 1, name: 'x' });
  });
});
