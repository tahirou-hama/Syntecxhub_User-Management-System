import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';

import Dashboard from './Dashboard';
import dashboardService from '../services/dashboardService';

vi.mock('../services/dashboardService', () => ({
  default: {
    getOverview: vi.fn(),
  },
}));

function createOverview(totalUsers = 25) {
  return {
    statistics: {
      totalUsers,
      activeUsers: 20,
      administrators: 2,
      suspendedUsers: 1,
    },
    recentUsers: [
      {
        _id: 'user-1',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        role: 'admin',
        status: 'active',
        createdAt: '2026-01-15T10:00:00.000Z',
      },
    ],
  };
}

describe('Dashboard page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    dashboardService.getOverview.mockResolvedValue(createOverview());
  });

  it('should display the dashboard heading and description', async () => {
   render(<Dashboard />, { wrapper: MemoryRouter });

    expect(
      screen.getByRole('heading', { name: /dashboard overview/i }),
    ).toBeInTheDocument();

    expect(
      screen.getByText(/monitor your users and account activity/i),
    ).toBeInTheDocument();

    await screen.findByText('25');
  });

  it('should display a loading indicator while retrieving dashboard data', () => {
    dashboardService.getOverview.mockReturnValue(
      new Promise(() => {}),
    );

    render(<Dashboard />, { wrapper: MemoryRouter });

    expect(
      screen.getByText(/loading dashboard information/i),
    ).toBeInTheDocument();
  });

  it('should display all four dashboard statistics', async () => {
   render(<Dashboard />, { wrapper: MemoryRouter });

    expect(await screen.findByText('25')).toBeInTheDocument();
    expect(screen.getByText('20')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();

    expect(
      screen.getByText('Total users'),
    ).toBeInTheDocument();

    expect(
      screen.getByText('Active users'),
    ).toBeInTheDocument();

    expect(
      screen.getByText('Administrators'),
    ).toBeInTheDocument();

    expect(
      screen.getByText('Suspended users'),
    ).toBeInTheDocument();
  });

  it('should display recent users after loading dashboard data', async () => {
    render(<Dashboard />, { wrapper: MemoryRouter });

    expect(
      await screen.findByRole('heading', { name: /recent users/i }),
    ).toBeInTheDocument();

    expect(screen.getAllByText('John Doe').length).toBeGreaterThan(0);
    expect(
      screen.getAllByText('john@example.com').length,
    ).toBeGreaterThan(0);
  });

  it('should refresh dashboard data when the Refresh button is clicked', async () => {
    const user = userEvent.setup();

    dashboardService.getOverview
      .mockResolvedValueOnce(createOverview(25))
      .mockResolvedValueOnce(createOverview(30));

    render(<Dashboard />, { wrapper: MemoryRouter });

    expect(await screen.findByText('25')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /refresh/i }),
    );

    await waitFor(() => {
      expect(screen.getByText('30')).toBeInTheDocument();
    });

    expect(dashboardService.getOverview).toHaveBeenCalledTimes(2);
  });

  it('should display an error when the initial dashboard request fails', async () => {
    dashboardService.getOverview.mockRejectedValueOnce(
      new Error('Dashboard service unavailable'),
    );

  render(<Dashboard />, { wrapper: MemoryRouter });

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Unable to load dashboard information. Please try again.',
    );

    expect(
      screen.getByRole('button', { name: /try again/i }),
    ).toBeInTheDocument();
  });

  it('should allow retrying after an initial loading error', async () => {
    const user = userEvent.setup();

    dashboardService.getOverview
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce(createOverview(30));

   render(<Dashboard />, { wrapper: MemoryRouter });

    expect(await screen.findByRole('alert')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /try again/i }),
    );

    await waitFor(() => {
      expect(screen.getByText('30')).toBeInTheDocument();
    });

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(dashboardService.getOverview).toHaveBeenCalledTimes(2);
  });

  it('should display an error if refreshing dashboard data fails', async () => {
    const user = userEvent.setup();

    dashboardService.getOverview
      .mockResolvedValueOnce(createOverview(25))
      .mockRejectedValueOnce(new Error('Refresh failed'));

  render(<Dashboard />, { wrapper: MemoryRouter });

    expect(await screen.findByText('25')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /refresh/i }),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Unable to refresh dashboard information.',
    );
  });

  it('should remove the loading indicator after data is loaded', async () => {
   render(<Dashboard />, { wrapper: MemoryRouter });

    await screen.findByText('25');

    expect(
      screen.queryByText(/loading dashboard information/i),
    ).not.toBeInTheDocument();
  });
});
