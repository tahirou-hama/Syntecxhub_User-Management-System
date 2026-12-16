import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import Users from './Users';
import userService from '../services/userService';

vi.mock('../services/userService', () => ({
  default: {
    getUsers: vi.fn(),
    getUserById: vi.fn(),
    createUser: vi.fn(),
    updateUser: vi.fn(),
    deleteUser: vi.fn(),
  },
}));

vi.mock('../hooks/useAuth', () => ({
  default: vi.fn(() => ({
    user: {
      _id: 'admin-1',
      firstName: 'Bilan',
      lastName: 'Toudou',
      email: 'bilan@example.com',
      role: 'admin',
      status: 'active',
    },
    isAdmin: true,
  })),
}));

const adminUser = {
  _id: 'admin-1',
  firstName: 'Bilan',
  lastName: 'Toudou',
  email: 'bilan@example.com',
  role: 'admin',
  status: 'active',
  createdAt: '2026-01-15T10:00:00.000Z',
  updatedAt: '2026-01-15T10:00:00.000Z',
};

const regularUser = {
  _id: 'user-1',
  firstName: 'Amina',
  lastName: 'Moussa',
  email: 'amina@example.com',
  role: 'user',
  status: 'active',
  createdAt: '2026-02-10T10:00:00.000Z',
  updatedAt: '2026-02-10T10:00:00.000Z',
};

const mockUsersResponse = {
  users: [adminUser, regularUser],
  pagination: {
    totalUsers: 2,
    currentPage: 1,
    totalPages: 1,
    pageSize: 10,
  },
};

describe('Users page', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    userService.getUsers.mockResolvedValue(mockUsersResponse);
  });

  it('renders the page heading and initial loading state', () => {
    userService.getUsers.mockReturnValue(new Promise(() => {}));

    render(<Users />);

    expect(
      screen.getByRole('heading', { name: 'User management' }),
    ).toBeInTheDocument();

    expect(screen.getByText('Loading users...')).toBeInTheDocument();
  });

  it('loads and displays users from the API', async () => {
    render(<Users />);

    expect(await screen.findAllByText('Amina Moussa')).not.toHaveLength(0);
    expect(screen.getAllByText('amina@example.com').length).toBeGreaterThan(0);

    expect(
      screen.getByText('2 user accounts found'),
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(userService.getUsers).toHaveBeenCalledWith({
        page: 1,
        limit: 10,
        sortBy: 'createdAt',
        order: 'desc',
      });
    });
  });

  it('shows an error when the initial user request fails', async () => {
    userService.getUsers.mockRejectedValueOnce(
      new Error('Unable to load users'),
    );

    render(<Users />);

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent('Unable to load users');

    expect(
      screen.getByRole('button', { name: 'Try again' }),
    ).toBeInTheDocument();
  });

  it('refreshes the user list when Refresh is clicked', async () => {
    const user = userEvent.setup();

    render(<Users />);

    expect(await screen.findAllByText('Amina Moussa')).not.toHaveLength(0);

    await user.click(screen.getByRole('button', { name: /refresh/i }));

    await waitFor(() => {
      expect(userService.getUsers).toHaveBeenCalledTimes(2);
    });
  });

  it('opens the create-user form when Add user is clicked', async () => {
    const user = userEvent.setup();

    render(<Users />);

    await screen.findAllByText('Amina Moussa');

    await user.click(screen.getByRole('button', { name: /add user/i }));

    expect(
      screen.getByRole('heading', { name: /create new user/i }),
    ).toBeInTheDocument();
  });

  it('opens the user profile when View is clicked', async () => {
    const user = userEvent.setup();

    render(<Users />);

    await screen.findAllByText('Amina Moussa');

    await user.click(
      screen.getAllByRole('button', { name: 'View Amina Moussa' })[0],
    );

    expect(
      screen.getByRole('dialog', { name: 'User profile' }),
    ).toBeInTheDocument();

    expect(screen.getAllByText('amina@example.com').length).toBeGreaterThan(0);
  });

  it('searches users after the debounce delay', async () => {
    const user = userEvent.setup();

    render(<Users />);

    await screen.findAllByText('Amina Moussa');

    await user.type(screen.getByLabelText('Search users'), 'amina');

    await waitFor(() => {
      expect(userService.getUsers).toHaveBeenLastCalledWith({
        page: 1,
        limit: 10,
        sortBy: 'createdAt',
        order: 'desc',
        search: 'amina',
      });
    });
  });

  it('filters users by administrator role', async () => {
    const user = userEvent.setup();

    render(<Users />);

    await screen.findAllByText('Amina Moussa');

    await user.selectOptions(
      screen.getByLabelText('Role'),
      'admin',
    );

    await waitFor(() => {
      expect(userService.getUsers).toHaveBeenLastCalledWith({
        page: 1,
        limit: 10,
        sortBy: 'createdAt',
        order: 'desc',
        role: 'admin',
      });
    });
  });

  it('filters users by suspended account status', async () => {
    const user = userEvent.setup();

    render(<Users />);

    await screen.findAllByText('Amina Moussa');

    await user.selectOptions(
      screen.getByLabelText('Account status'),
      'suspended',
    );

    await waitFor(() => {
      expect(userService.getUsers).toHaveBeenLastCalledWith({
        page: 1,
        limit: 10,
        sortBy: 'createdAt',
        order: 'desc',
        status: 'suspended',
      });
    });
  });

  it('clears active filters and reloads the unfiltered user list', async () => {
    const user = userEvent.setup();

    render(<Users />);

    await screen.findAllByText('Amina Moussa');

    await user.selectOptions(
      screen.getByLabelText('Role'),
      'admin',
    );

    await user.selectOptions(
      screen.getByLabelText('Account status'),
      'suspended',
    );

    await waitFor(() => {
      expect(userService.getUsers).toHaveBeenLastCalledWith({
        page: 1,
        limit: 10,
        sortBy: 'createdAt',
        order: 'desc',
        role: 'admin',
        status: 'suspended',
      });
    });

    await user.click(
      screen.getByRole('button', { name: /clear filters/i }),
    );

    await waitFor(() => {
      expect(userService.getUsers).toHaveBeenLastCalledWith({
        page: 1,
        limit: 10,
        sortBy: 'createdAt',
        order: 'desc',
      });
    });
  });
  it('sorts users by name in ascending order', async () => {
    const user = userEvent.setup();

    render(<Users />);
    await screen.findAllByText('Amina Moussa');

    await user.click(
      screen.getByRole('button', { name: 'Sort by User' }),
    );

    await waitFor(() => {
      expect(userService.getUsers).toHaveBeenLastCalledWith({
        page: 1,
        limit: 10,
        sortBy: 'firstName',
        order: 'asc',
      });
    });
  });

  it('toggles sorting direction when the same column is clicked again', async () => {
    const user = userEvent.setup();

    render(<Users />);
    await screen.findAllByText('Amina Moussa');

    await user.click(
      screen.getByRole('button', { name: 'Sort by Role' }),
    );

    await waitFor(() => {
      expect(userService.getUsers).toHaveBeenLastCalledWith({
        page: 1,
        limit: 10,
        sortBy: 'role',
        order: 'asc',
      });
    });

    await user.click(
      screen.getByRole('button', { name: 'Sort by Role' }),
    );

    await waitFor(() => {
      expect(userService.getUsers).toHaveBeenLastCalledWith({
        page: 1,
        limit: 10,
        sortBy: 'role',
        order: 'desc',
      });
    });
  });

  it('changes the number of users displayed per page', async () => {
    const user = userEvent.setup();

    render(<Users />);
    await screen.findAllByText('Amina Moussa');

    await user.selectOptions(
      screen.getByLabelText('Rows per page'),
      '20',
    );

    await waitFor(() => {
      expect(userService.getUsers).toHaveBeenLastCalledWith({
        page: 1,
        limit: 20,
        sortBy: 'createdAt',
        order: 'desc',
      });
    });
  });
  it('navigates to the next page', async () => {
    const user = userEvent.setup();

    userService.getUsers.mockImplementation(async (params) => ({
      ...mockUsersResponse,
      pagination: {
        ...mockUsersResponse.pagination,
        totalUsers: 25,
        currentPage: params.page,
        totalPages: 3,
        pageSize: params.limit,
      },
    }));

    render(<Users />);

    await screen.findAllByText('Amina Moussa');

    await user.click(
      screen.getByRole('button', { name: 'Next page' }),
    );

    await waitFor(() => {
      expect(userService.getUsers).toHaveBeenLastCalledWith({
        page: 2,
        limit: 10,
        sortBy: 'createdAt',
        order: 'desc',
      });

      expect(screen.getByText('Page 2 of 3')).toBeInTheDocument();
    });
    });

  it('creates a user successfully', async () => {
    const user = userEvent.setup();

    userService.createUser.mockResolvedValue({
      ...regularUser,
      _id: 'user-2',
      firstName: 'Mariam',
    });

    render(<Users />);
    await screen.findAllByText('Amina Moussa');

    await user.click(screen.getByRole('button', { name: /add user/i }));

    await user.type(screen.getByLabelText('First name'), 'Mariam');
    await user.type(screen.getByLabelText('Last name'), 'Ibrahim');
    await user.type(screen.getByLabelText('Email address'), 'mariam@example.com');
    await user.type(screen.getByLabelText('Password'), 'SecurePass123!');

    await user.click(screen.getByRole('button', { name: 'Create user' }));

    await waitFor(() => {
      expect(userService.createUser).toHaveBeenCalledWith(
        expect.objectContaining({
          firstName: 'Mariam',
          lastName: 'Ibrahim',
          email: 'mariam@example.com',
          password: 'SecurePass123!',
        }),
      );
    });

    expect(await screen.findByText('User created successfully.')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('displays an error when user creation fails', async () => {
    const user = userEvent.setup();

    userService.createUser.mockRejectedValue({
      response: { data: { message: 'Email already exists.' } },
    });

    render(<Users />);
    await screen.findAllByText('Amina Moussa');

    await user.click(screen.getByRole('button', { name: /add user/i }));

    await user.type(screen.getByLabelText('First name'), 'Mariam');
    await user.type(screen.getByLabelText('Last name'), 'Ibrahim');
    await user.type(screen.getByLabelText('Email address'), 'mariam@example.com');
    await user.type(screen.getByLabelText('Password'), 'SecurePass123!');

    await user.click(screen.getByRole('button', { name: 'Create user' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Email already exists.',
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('updates a user successfully', async () => {
    const user = userEvent.setup();

    userService.updateUser.mockResolvedValue({
      ...regularUser,
      firstName: 'Amina Updated',
    });

    render(<Users />);
    await screen.findAllByText('Amina Moussa');

    await user.click(
      screen.getAllByRole('button', { name: 'Edit Amina Moussa' })[0],
    );

    const firstNameInput = screen.getByLabelText('First name');

    await user.clear(firstNameInput);
    await user.type(firstNameInput, 'Amina Updated');

    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    await waitFor(() => {
      expect(userService.updateUser).toHaveBeenCalledWith(
        'user-1',
        expect.objectContaining({
          firstName: 'Amina Updated',
          lastName: 'Moussa',
          email: 'amina@example.com',
        }),
      );
    });

    expect(await screen.findByText('User updated successfully.')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('displays an error when updating a user fails', async () => {
    const user = userEvent.setup();

    userService.updateUser.mockRejectedValue({
      response: { data: { message: 'Unable to update user.' } },
    });

    render(<Users />);
    await screen.findAllByText('Amina Moussa');

    await user.click(
      screen.getAllByRole('button', { name: 'Edit Amina Moussa' })[0],
    );

    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Unable to update user.',
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('deletes a user successfully', async () => {
    const user = userEvent.setup();

    userService.deleteUser.mockResolvedValue({
      success: true,
      message: 'User deleted successfully.',
    });

    render(<Users />);
    await screen.findAllByText('Amina Moussa');

    await user.click(
      screen.getAllByRole('button', { name: 'Delete Amina Moussa' })[0],
    );

    expect(screen.getByRole('alertdialog')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Delete user' }));

    await waitFor(() => {
      expect(userService.deleteUser).toHaveBeenCalledWith('user-1');
    });

    expect(await screen.findByText('User deleted successfully.')).toBeInTheDocument();
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('displays an error when deleting a user fails', async () => {
    const user = userEvent.setup();

    userService.deleteUser.mockRejectedValue({
      response: { data: { message: 'Unable to delete user.' } },
    });

    render(<Users />);
    await screen.findAllByText('Amina Moussa');

    await user.click(
      screen.getAllByRole('button', { name: 'Delete Amina Moussa' })[0],
    );

    await user.click(screen.getByRole('button', { name: 'Delete user' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Unable to delete user.',
    );
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
  });

  it('prevents deleting the currently logged-in administrator', async () => {
    render(<Users />);

    await screen.findAllByText('Bilan Toudou');

    const deleteButtons = screen.getAllByRole('button', {
      name: 'Delete Bilan Toudou',
    });

    expect(deleteButtons.length).toBeGreaterThan(0);

    deleteButtons.forEach((button) => {
      expect(button).toBeDisabled();
    });

    expect(userService.deleteUser).not.toHaveBeenCalled();
  });
  });
