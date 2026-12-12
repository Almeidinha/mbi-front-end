import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('@/services/axios', () => ({
  default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}));

import AxiosClient from '@/services/axios';
import { getAllUsersFn, getUserListFn } from '@/hooks/controllers/user/queries';
import { getAllConnectionsFn, getConnectionOptionsFn } from '@/hooks/controllers/connections/queries';
import { getFieldListFn } from '@/hooks/controllers/fields/query';

const get = vi.mocked(AxiosClient.get);

beforeEach(() => {
  get.mockReset();
});

const pageResult = <T,>(content: T[]) => ({
  data: { content, page: 0, size: 1000, totalElements: content.length, totalPages: 1, first: true, last: true },
});

describe('user queries', () => {
  it('getAllUsersFn unwraps PageResult content from /user/all', async () => {
    get.mockResolvedValueOnce(pageResult([{ id: 1 }, { id: 2 }]));
    const users = await getAllUsersFn();

    expect(users).toEqual([{ id: 1 }, { id: 2 }]);
    expect(get).toHaveBeenCalledWith('/user/all', { params: { size: 1000 } });
  });

  it('getUserListFn returns the page from /user/list with page params', async () => {
    const page = pageResult([{ id: 3 }]);
    get.mockResolvedValueOnce(page);

    const result = await getUserListFn(2, 25);

    expect(result).toBe(page.data);
    expect(get).toHaveBeenCalledWith('/user/list', { params: { page: 2, size: 25 } });
  });
});

describe('connection queries', () => {
  it('getAllConnectionsFn unwraps PageResult content from /connection/list', async () => {
    get.mockResolvedValueOnce(pageResult([{ tenantId: 'a' }]));
    const connections = await getAllConnectionsFn();

    expect(connections).toEqual([{ tenantId: 'a' }]);
    expect(get).toHaveBeenCalledWith('/connection/list', { params: { size: 1000 } });
  });

  it('getConnectionOptionsFn returns the compact list from /connection/options', async () => {
    get.mockResolvedValueOnce({ data: [{ id: 'uuid-1', connectionName: 'Local' }] });
    const options = await getConnectionOptionsFn();

    expect(options).toEqual([{ id: 'uuid-1', connectionName: 'Local' }]);
    expect(get).toHaveBeenCalledWith('/connection/options');
  });
});

describe('field queries', () => {
  it('getFieldListFn hits the compact list endpoint', async () => {
    get.mockResolvedValueOnce({ data: [{ fieldId: 1, name: 'x' }] });
    const fields = await getFieldListFn(42);

    expect(fields).toEqual([{ fieldId: 1, name: 'x' }]);
    expect(get).toHaveBeenCalledWith('/field/list/42');
  });
});
