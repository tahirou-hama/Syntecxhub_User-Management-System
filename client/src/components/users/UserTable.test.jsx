import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

import UserTable from './UserTable';

const currentUser = {
  _id: 'admin-1',
  firstName: 'Bilan',
  lastName: 'Toudou',
  email: 'bilan@example.com',
  role: 'admin',
  status: 'active',
  createdAt: '2026-01-15T10:00:00.000Z',
};

const regularUser = {
  _id: 'user-1',
  firstName: 'Amina',
  lastName: 'Moussa',
  email: 'amina@example.com',
  role: 'user',
  status: 'inactive',
  createdAt: '2026-02-10T10:00:00.000Z',
};

const defaultProps = {
  users: [currentUser, regularUser],
  sorting: { sortBy: 'createdAt', order: 'desc' },
  onSort: vi.fn(),
  onView: vi.fn(),
  onEdit: vi.fn(),
  onDelete: vi.fn(),
  currentUserId: currentUser._id,
};

describe('UserTable', () => {
  it('renders user names, emails, roles, and statuses', () => {
    render(<UserTable {...defaultProps} />);

    expect(screen.getAllByText('Bilan Toudou').length).toBeGreaterThan(0);
    expect(screen.getAllByText('bilan@example.com').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Amina Moussa').length).toBeGreaterThan(0);
    expect(screen.getAllByText('amina@example.com').length).toBeGreaterThan(0);

    expect(screen.getAllByText('Administrator').length).toBeGreaterThan(0);
    expect(screen.getAllByText('User').length).toBeGreaterThan(0);
    expect(screen.getAllByText('active').length).toBeGreaterThan(0);
    expect(screen.getAllByText('inactive').length).toBeGreaterThan(0);
  });

  it('displays an empty state when there are no users', () => {
    render(
      <UserTable
        {...defaultProps}
        users={[]}
      />,
    );

    expect(screen.getByText('No users found')).toBeInTheDocument();
    expect(screen.getByText(/adjusting your search or filters/i)).toBeInTheDocument();
  });

  it('calls onSort with the selected field', () => {
    const onSort = vi.fn();

    render(
      <UserTable
        {...defaultProps}
        onSort={onSort}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /sort by role/i }));

    expect(onSort).toHaveBeenCalledWith('role');
  });

  it('calls onView with the selected user', () => {
    const onView = vi.fn();

    render(
      <UserTable
        {...defaultProps}
        onView={onView}
      />,
    );

    fireEvent.click(
      screen.getAllByRole('button', { name: 'View Amina Moussa' })[0],
    );

    expect(onView).toHaveBeenCalledWith(regularUser);
  });

  it('calls onEdit with the selected user', () => {
    const onEdit = vi.fn();

    render(
      <UserTable
        {...defaultProps}
        onEdit={onEdit}
      />,
    );

    fireEvent.click(
      screen.getAllByRole('button', { name: 'Edit Amina Moussa' })[0],
    );

    expect(onEdit).toHaveBeenCalledWith(regularUser);
  });

  it('calls onDelete with the selected user', () => {
    const onDelete = vi.fn();

    render(
      <UserTable
        {...defaultProps}
        onDelete={onDelete}
      />,
    );

    fireEvent.click(
      screen.getAllByRole('button', { name: 'Delete Amina Moussa' })[0],
    );

    expect(onDelete).toHaveBeenCalledWith(regularUser);
  });

  it('prevents deleting the currently authenticated administrator', () => {
    render(<UserTable {...defaultProps} />);

    const deleteButton = screen.getAllByRole('button', {
      name: 'Delete Bilan Toudou',
    })[0];

    expect(deleteButton).toBeDisabled();
    expect(deleteButton).toHaveAttribute(
      'title',
      'You cannot delete your own account',
    );
  });

  it('allows deleting another user', () => {
    render(<UserTable {...defaultProps} />);

    const deleteButton = screen.getAllByRole('button', {
      name: 'Delete Amina Moussa',
    })[0];

    expect(deleteButton).toBeEnabled();
  });
});
