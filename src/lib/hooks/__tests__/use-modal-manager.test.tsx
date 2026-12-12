// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useModalManager } from '@/lib/hooks/use-modal-manager';

describe('useModalManager', () => {
  it('starts closed with empty content', () => {
    const { result } = renderHook(() => useModalManager());
    expect(result.current.modalOpen).toBe(false);
    expect(result.current.modalTitle).toBe('');
    expect(result.current.modalContent).toBeUndefined();
  });

  it('openModal sets title, content, and opens', () => {
    const { result } = renderHook(() => useModalManager());
    act(() => result.current.openModal('Title', 'Content'));

    expect(result.current.modalOpen).toBe(true);
    expect(result.current.modalTitle).toBe('Title');
    expect(result.current.modalContent).toBe('Content');
  });

  it('closeModal closes and clears content', () => {
    const { result } = renderHook(() => useModalManager());
    act(() => result.current.openModal('Title', 'Content'));
    act(() => result.current.closeModal());

    expect(result.current.modalOpen).toBe(false);
    expect(result.current.modalContent).toBeUndefined();
  });
});
