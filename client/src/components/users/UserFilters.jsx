import {
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';

function UserFilters({
  filters,
  onFilterChange,
  onReset,
}) {
  const hasActiveFilters =
    filters.search ||
    filters.role ||
    filters.status;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <SlidersHorizontal size={18} className="text-indigo-600" />
        <h2 className="font-semibold text-slate-900">
          Search and filters
        </h2>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="xl:col-span-2">
          <label
            htmlFor="user-search"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Search users
          </label>

          <div className="relative">
            <Search
              size={18}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              id="user-search"
              type="search"
              value={filters.search}
              onChange={(event) =>
                onFilterChange('search', event.target.value)
              }
              maxLength={100}
              placeholder="Search by name or email..."
              className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="user-role"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Role
          </label>

          <select
            id="user-role"
            value={filters.role}
            onChange={(event) =>
              onFilterChange('role', event.target.value)
            }
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          >
            <option value="">All roles</option>
            <option value="admin">Administrator</option>
            <option value="user">User</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="user-status"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Account status
          </label>

          <select
            id="user-status"
            value={filters.status}
            onChange={(event) =>
              onFilterChange('status', event.target.value)
            }
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-indigo-600"
          >
            <X size={15} />
            Clear filters
          </button>
        </div>
      )}
    </section>
  );
}

export default UserFilters;
