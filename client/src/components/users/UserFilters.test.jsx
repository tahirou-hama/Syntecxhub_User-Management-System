import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

import UserFilters from './UserFilters';

describe('UserFilters', () => {
  const defaultFilters = {
    search: '',
    role: '',
    status: '',
  };

  it('renders search, role, and status controls', () => {
    render(
      <UserFilters
        filters={defaultFilters}
        onFilterChange={vi.fn()}
        onReset={vi.fn()}
      />,
    );

    expect(screen.getByLabelText(/search users/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^role$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/account status/i)).toBeInTheDocument();
  });

  it('updates the search filter', () => {
    const onFilterChange = vi.fn();

    render(
      <UserFilters
        filters={defaultFilters}
        onFilterChange={onFilterChange}
        onReset={vi.fn()}
      />,
    );

    fireEvent.change(screen.getByLabelText(/search users/i), {
      target: { value: 'Bilan' },
    });

    expect(onFilterChange).toHaveBeenCalledWith('search', 'Bilan');
  });

  it('updates the role filter', () => {
    const onFilterChange = vi.fn();

    render(
      <UserFilters
        filters={defaultFilters}
        onFilterChange={onFilterChange}
        onReset={vi.fn()}
      />,
    );

    fireEvent.change(screen.getByLabelText(/^role$/i), {
      target: { value: 'admin' },
    });

    expect(onFilterChange).toHaveBeenCalledWith('role', 'admin');
  });

  it('updates the account status filter', () => {
    const onFilterChange = vi.fn();

    render(
      <UserFilters
        filters={defaultFilters}
        onFilterChange={onFilterChange}
        onReset={vi.fn()}
      />,
    );

    fireEvent.change(screen.getByLabelText(/account status/i), {
      target: { value: 'active' },
    });

    expect(onFilterChange).toHaveBeenCalledWith('status', 'active');
  });

  it('does not show the clear button when no filters are active', () => {
    render(
      <UserFilters
        filters={defaultFilters}
        onFilterChange={vi.fn()}
        onReset={vi.fn()}
      />,
    );

    expect(
      screen.queryByRole('button', { name: /clear filters/i }),
    ).not.toBeInTheDocument();
  });

  it('shows the clear button when a filter is active', () => {
    render(
      <UserFilters
        filters={{ ...defaultFilters, role: 'admin' }}
        onFilterChange={vi.fn()}
        onReset={vi.fn()}
      />,
    );

    expect(
      screen.getByRole('button', { name: /clear filters/i }),
    ).toBeInTheDocument();
  });

  it('calls onReset when clear filters is clicked', () => {
    const onReset = vi.fn();

    render(
      <UserFilters
        filters={{ ...defaultFilters, search: 'Bilan' }}
        onFilterChange={vi.fn()}
        onReset={onReset}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /clear filters/i }));

    expect(onReset).toHaveBeenCalledTimes(1);
  });
});
