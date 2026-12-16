import { useEffect, useState } from 'react';
import {
  Activity,
  ShieldCheck,
  Users,
  UserRoundCheck,
  RefreshCw,
} from 'lucide-react';

import StatCard from '../components/dashboard/StatCard';
import RecentUsers from '../components/dashboard/RecentUsers';
import dashboardService from '../services/dashboardService';

function Dashboard() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Initial data loading.
  useEffect(() => {
    let cancelled = false;

    const loadOverview = async () => {
      try {
        const data = await dashboardService.getOverview();

        if (!cancelled) {
          setOverview(data);
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              'Unable to load dashboard information. Please try again.',
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadOverview();

    return () => {
      cancelled = true;
    };
  }, []);

  // Manual refresh.
  const handleRefresh = async () => {
    setLoading(true);
    setError('');

    try {
      const data = await dashboardService.getOverview();
      setOverview(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to refresh dashboard information.',
      );
    } finally {
      setLoading(false);
    }
  };

  const statistics = overview?.statistics;

  const cards = [
    {
      title: 'Total users',
      value: statistics?.totalUsers ?? 0,
      icon: Users,
      description: 'All registered accounts',
      iconColor: 'bg-indigo-50 text-indigo-600',
    },
    {
      title: 'Active users',
      value: statistics?.activeUsers ?? 0,
      icon: UserRoundCheck,
      description: 'Currently active accounts',
      iconColor: 'bg-emerald-50 text-emerald-600',
    },
    {
      title: 'Administrators',
      value: statistics?.administrators ?? 0,
      icon: ShieldCheck,
      description: 'Accounts with admin access',
      iconColor: 'bg-violet-50 text-violet-600',
    },
    {
      title: 'Suspended users',
      value: statistics?.suspendedUsers ?? 0,
      icon: Activity,
      description: 'Accounts currently suspended',
      iconColor: 'bg-rose-50 text-rose-600',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Dashboard overview
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Monitor your users and account activity.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700"
        >
          <p>{error}</p>
          <button
            type="button"
            onClick={handleRefresh}
            className="font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <StatCard
            key={card.title}
            {...card}
            value={loading && !overview ? 0 : card.value}
          />
        ))}
      </section>

      {loading && !overview ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
          <p className="mt-4 text-sm text-slate-500">
            Loading dashboard information...
          </p>
        </div>
      ) : (
        overview && <RecentUsers users={overview.recentUsers} />
      )}
    </div>
  );
}

export default Dashboard;
