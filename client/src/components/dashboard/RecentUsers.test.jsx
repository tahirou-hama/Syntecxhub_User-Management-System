import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import RecentUsers from './RecentUsers';

const mockUsers = [
  {
    _id: 'user-1',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    role: 'admin',
    status: 'active',
    createdAt: '2026-12-10T10:00:00.000Z',
  },
  {
    _id: 'user-2',
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'jane@example.com',
    role: 'user',
    status: 'inactive',
    createdAt: '2026-12-11T10:00:00.000Z',
  },
  {
    _id: 'user-3',
    firstName: 'Alex',
    lastName: 'Brown',
    email: 'alex@example.com',
    role: 'user',
    status: 'suspended',
    createdAt: '2026-12-12T10:00:00.000Z',
  },
];

function renderRecentUsers(users = mockUsers) {
  return render(
    <MemoryRouter>
      <RecentUsers users={users} />
    </MemoryRouter>,
  );
}

describe('RecentUsers', () => {
  it('should render the section heading and description', () => {
    renderRecentUsers();

    expect(screen.getByRole('heading', { name: 'Recent users' }))
      .toBeInTheDocument();

    expect(screen.getByText('The latest registered accounts.'))
      .toBeInTheDocument();
  });

  it('should display user names and email addresses', () => {
    renderRecentUsers();

    expect(screen.getAllByText('John Doe')).toHaveLength(2);
    expect(screen.getAllByText('Jane Smith')).toHaveLength(2);
    expect(screen.getAllByText('Alex Brown')).toHaveLength(2);

    expect(screen.getAllByText('john@example.com')).toHaveLength(2);
    expect(screen.getAllByText('jane@example.com')).toHaveLength(2);
    expect(screen.getAllByText('alex@example.com')).toHaveLength(2);
  });

  it('should display administrator and regular-user roles', () => {
    renderRecentUsers();

    expect(screen.getAllByText('admin')).toHaveLength(2);
    expect(screen.getAllByText('user')).toHaveLength(4);
  });

  it('should display all supported account statuses', () => {
    renderRecentUsers();

    expect(screen.getAllByText('active')).toHaveLength(2);
    expect(screen.getAllByText('inactive')).toHaveLength(2);
    expect(screen.getAllByText('suspended')).toHaveLength(2);
  });

  it('should display registration dates in the desktop table', () => {
    renderRecentUsers();

    const table = screen.getByRole('table');
    const firstRow = within(table).getByText('John Doe').closest('tr');

    expect(firstRow).not.toBeNull();

    expect(within(firstRow).getByText(
      new Date(mockUsers[0].createdAt).toLocaleDateString(),
    )).toBeInTheDocument();
  });

  it('should display the empty state when there are no users', () => {
    renderRecentUsers([]);

    expect(screen.getByText('No users yet')).toBeInTheDocument();

    expect(
      screen.getByText('Registered accounts will appear here.'),
    ).toBeInTheDocument();

    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('should provide a link to the user management page', () => {
    renderRecentUsers();

    expect(screen.getByRole('link', { name: /view all/i }))
      .toHaveAttribute('href', '/users');
  });

  it('should fall back to inactive styling for an unknown status', () => {
    const users = [
      {
        ...mockUsers[0],
        status: 'unknown',
      },
    ];

    renderRecentUsers(users);

    const badges = screen.getAllByText('unknown');

    expect(badges).toHaveLength(2);
    expect(badges[0]).toHaveClass('bg-slate-100');
    expect(badges[1]).toHaveClass('bg-slate-100');
  });
});
