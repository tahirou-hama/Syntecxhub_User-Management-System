import { beforeEach, describe, expect, it, vi } from 'vitest';

import api from './api';
import dashboardService from './dashboardService';

vi.mock('./api', () => ({
  default: {
    get: vi.fn(),
  },
}));

function createResponse(totalUsers = 0, users = []) {
  return {
    data: {
      data: {
        pagination: { totalUsers },
        users,
      },
    },
  };
}

describe('dashboardService', () => {
  const recentUsers = [
    {
      _id: 'user-1',
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
      role: 'admin',
      status: 'active',
    },
    {
      _id: 'user-2',
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane@example.com',
      role: 'user',
      status: 'active',
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();

    api.get
      .mockResolvedValueOnce(createResponse(25))
      .mockResolvedValueOnce(createResponse(20))
      .mockResolvedValueOnce(createResponse(2))
      .mockResolvedValueOnce(createResponse(1))
      .mockResolvedValueOnce(createResponse(0, recentUsers));
  });

  it('should make five API requests to retrieve dashboard data', async () => {
    await dashboardService.getOverview();

    expect(api.get).toHaveBeenCalledTimes(5);

    expect(api.get).toHaveBeenNthCalledWith(1, '/users', {
      params: { limit: 1 },
    });

    expect(api.get).toHaveBeenNthCalledWith(2, '/users', {
      params: { limit: 1, status: 'active' },
    });

    expect(api.get).toHaveBeenNthCalledWith(3, '/users', {
      params: { limit: 1, role: 'admin' },
    });

    expect(api.get).toHaveBeenNthCalledWith(4, '/users', {
      params: { limit: 1, status: 'suspended' },
    });

    expect(api.get).toHaveBeenNthCalledWith(5, '/users', {
      params: {
        limit: 5,
        page: 1,
        sortBy: 'createdAt',
        order: 'desc',
      },
    });
  });

  it('should correctly calculate all dashboard statistics', async () => {
    const result = await dashboardService.getOverview();

    expect(result.statistics).toEqual({
      totalUsers: 25,
      activeUsers: 20,
      administrators: 2,
      suspendedUsers: 1,
    });
  });

  it('should return the five most recent users from the API response', async () => {
    const result = await dashboardService.getOverview();

    expect(result.recentUsers).toEqual(recentUsers);
  });

  it('should return both statistics and recent users', async () => {
    const result = await dashboardService.getOverview();

    expect(result).toEqual({
      statistics: {
        totalUsers: 25,
        activeUsers: 20,
        administrators: 2,
        suspendedUsers: 1,
      },
      recentUsers,
    });
  });

  it('should propagate API errors', async () => {
    const apiError = new Error('Unable to retrieve users');

    api.get.mockReset();
    api.get.mockRejectedValueOnce(apiError);

    await expect(
      dashboardService.getOverview(),
    ).rejects.toBe(apiError);
  });
});
