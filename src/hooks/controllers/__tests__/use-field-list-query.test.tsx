// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';

vi.mock('@/services/axios', () => ({
  default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}));

import AxiosClient from '@/services/axios';
import { useFieldListQuery } from '@/hooks/controllers/fields';

const get = vi.mocked(AxiosClient.get);

const createWrapper = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const Wrapper = ({ children }: { children: React.ReactNode }) =>
    React.createElement(QueryClientProvider, { client }, children);
  Wrapper.displayName = 'QueryClientWrapper';
  return Wrapper;
};

beforeEach(() => {
  get.mockReset();
});

describe('useFieldListQuery', () => {
  it('fetches and exposes the compact field list', async () => {
    get.mockResolvedValueOnce({ data: [{ fieldId: 1, name: 'total' }] });

    const { result } = renderHook(() => useFieldListQuery(42), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.fields).toEqual([{ fieldId: 1, name: 'total' }]));
    expect(get).toHaveBeenCalledWith('/field/list/42');
  });

  it('does not fetch when indicatorId is undefined', () => {
    renderHook(() => useFieldListQuery(undefined), { wrapper: createWrapper() });
    expect(get).not.toHaveBeenCalled();
  });
});
