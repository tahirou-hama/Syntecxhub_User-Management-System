import { beforeEach, describe, expect, it, vi } from 'vitest';

import api from './api';
import userService from './userService';

vi.mock('./api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

const mockUser = {
  _id: 'user123',
  firstName: 'John',
  lastName: 'Doe',
  email: 'john@example.com',
  role: 'user',
  status: 'active',
};

describe('userService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetches users with the supplied query parameters', async () => {
    const mockData = {
      users: [mockUser],
      pagination: {
        totalUsers: 1,
        currentPage: 1,
        totalPages: 1,
        pageSize: 20,
      },
    };

    api.get.mockResolvedValue({
      data: { data: mockData },
    });

    const result = await userService.getUsers({
      search: 'John',
      role: 'user',
      page: 1,
      limit: 20,
    });

    expect(api.get).toHaveBeenCalledWith('/users', {
      params: {
        search: 'John',
        role: 'user',
        page: 1,
        limit: 20,
      },
    });

    expect(result).toEqual(mockData);
  });

  it('fetches a user by ID', async () => {
    api.get.mockResolvedValue({
      data: {
        data: { user: mockUser },
      },
    });

    const result = await userService.getUserById('user123');

    expect(api.get).toHaveBeenCalledWith('/users/user123');
    expect(result).toEqual(mockUser);
  });

  it('creates a user', async () => {
    const userData = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
      password: 'SecurePass123',
    };

    api.post.mockResolvedValue({
      data: {
        data: { user: mockUser },
      },
    });

    const result = await userService.createUser(userData);

    expect(api.post).toHaveBeenCalledWith('/users', userData);
    expect(result).toEqual(mockUser);
  });

  it('updates a user', async () => {
    const userData = {
      firstName: 'John',
      status: 'inactive',
    };

    api.put.mockResolvedValue({
      data: {
        data: {
          user: { ...mockUser, ...userData },
        },
      },
    });

    const result = await userService.updateUser('user123', userData);

    expect(api.put).toHaveBeenCalledWith('/users/user123', userData);
    expect(result.status).toBe('inactive');
  });

  it('deletes a user', async () => {
    const mockResponse = {
      success: true,
      message: 'User deleted successfully.',
    };

    api.delete.mockResolvedValue({
      data: mockResponse,
    });

    const result = await userService.deleteUser('user123');

    expect(api.delete).toHaveBeenCalledWith('/users/user123');
    expect(result).toEqual(mockResponse);
  });

  it('propagates API errors', async () => {
    const error = new Error('Network error');

    api.get.mockRejectedValue(error);

    await expect(userService.getUsers()).rejects.toThrow('Network error');
  });
});
