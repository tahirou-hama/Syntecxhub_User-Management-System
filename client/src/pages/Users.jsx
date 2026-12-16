import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Plus,
  RefreshCw,
  Users as UsersIcon,
} from 'lucide-react';

import UserFilters from '../components/users/UserFilters';
import UserTable from '../components/users/UserTable';
import UserFormModal from '../components/users/UserFormModal';
import DeleteUserModal from '../components/users/DeleteUserModal';

import useAuth from '../hooks/useAuth';
import userService from '../services/userService';

const initialFilters = {
  search: '',
  role: '',
  status: '',
};

const initialSorting = {
  sortBy: 'createdAt',
  order: 'desc',
};

function getErrorMessage(error) {
  return (
    error.response?.data?.message ||
    error.message ||
    'Something went wrong. Please try again.'
  );
}

function formatDate(date) {
  if (!date) {
    return 'Not available';
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Not available';
  }

  return parsedDate.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function UserDetailsModal({ user, onClose }) {
  if (!user) {
    return null;
  }

  const fields = [
    { label: 'First name', value: user.firstName },
    { label: 'Last name', value: user.lastName },
    { label: 'Email address', value: user.email },
    { label: 'Role', value: user.role },
    { label: 'Account status', value: user.status },
    { label: 'Date created', value: formatDate(user.createdAt) },
    { label: 'Last updated', value: formatDate(user.updatedAt) },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-details-title"
        className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div className="border-b border-slate-100 px-6 py-5">
          <h2
            id="user-details-title"
            className="text-lg font-bold text-slate-900"
          >
            User profile
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Account information and details.
          </p>
        </div>

        <div className="divide-y divide-slate-100 px-6">
          {fields.map((field) => (
            <div
              key={field.label}
              className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <span className="text-sm text-slate-500">
                {field.label}
              </span>
              <span className="break-all text-sm font-medium capitalize text-slate-800 sm:text-right">
                {field.value || 'Not available'}
              </span>
            </div>
          ))}
        </div>

        <div className="flex justify-end border-t border-slate-100 bg-slate-50 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Close
          </button>
        </div>
      </section>
    </div>
  );
}

function Users() {
  const { user: currentUser } = useAuth();

  const currentUserId = currentUser?._id || currentUser?.id;

  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({
    totalUsers: 0,
    currentPage: 1,
    totalPages: 1,
    pageSize: 10,
  });

  const [filters, setFilters] = useState(initialFilters);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sorting, setSorting] = useState(initialSorting);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [refreshKey, setRefreshKey] = useState(0);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [modal, setModal] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [actionError, setActionError] = useState('');

  // Debounce the search field to avoid sending a request on every keystroke.
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedSearch(filters.search.trim());
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [filters.search]);

  // Load users using the backend's search, filter, sorting and pagination API.
  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      const params = {
        page,
        limit: pageSize,
        sortBy: sorting.sortBy,
        order: sorting.order,
      };

      if (debouncedSearch) {
        params.search = debouncedSearch;
      }

      if (filters.role) {
        params.role = filters.role;
      }

      if (filters.status) {
        params.status = filters.status;
      }

      const result = await userService.getUsers(params);

      setUsers(result.users || []);

      const nextPagination = {
        totalUsers: result.pagination?.totalUsers ?? 0,
        currentPage: result.pagination?.currentPage ?? page,
        totalPages: result.pagination?.totalPages ?? 1,
        pageSize: result.pagination?.pageSize ?? pageSize,
      };

      setPagination(nextPagination);

      // If the last page becomes empty after deleting a user,
      // move back to the last available page.
      if (page > Math.max(nextPagination.totalPages, 1)) {
        setPage(Math.max(nextPagination.totalPages, 1));
      }
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  }, [
    page,
    pageSize,
    sorting.sortBy,
    sorting.order,
    debouncedSearch,
    filters.role,
    filters.status,
  ]);

   useEffect(() => {
    // Schedule the API request outside the synchronous effect execution.
    Promise.resolve().then(() => fetchUsers());
  }, [fetchUsers, refreshKey]);
  const handleFilterChange = (field, value) => {
    setFilters((previous) => ({
      ...previous,
      [field]: value,
    }));

    setPage(1);
    setSuccessMessage('');
  };

  const handleResetFilters = () => {
    setFilters(initialFilters);
    setPage(1);
    setSuccessMessage('');
  };

  const handleSort = (field) => {
    setSorting((previous) => ({
      sortBy: field,
      order:
        previous.sortBy === field && previous.order === 'asc'
          ? 'desc'
          : 'asc',
    }));

    setPage(1);
  };

  const openModal = (type, user = null) => {
    setSelectedUser(user);
    setActionError('');
    setSuccessMessage('');
    setModal(type);
  };

  const closeModal = () => {
    if (isSubmitting || isDeleting) {
      return;
    }

    setModal(null);
    setSelectedUser(null);
    setActionError('');
  };

  const handleSaveUser = async (userData) => {
    setIsSubmitting(true);
    setActionError('');

    try {
      if (modal === 'edit' && selectedUser) {
        await userService.updateUser(selectedUser._id, userData);
        setSuccessMessage('User updated successfully.');
      } else {
        await userService.createUser(userData);
        setSuccessMessage('User created successfully.');
      }

      setModal(null);
      setSelectedUser(null);
      setPage(1);
      setRefreshKey((previous) => previous + 1);
    } catch (requestError) {
      setActionError(getErrorMessage(requestError));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!selectedUser) {
      return;
    }

    setIsDeleting(true);
    setActionError('');

    try {
      await userService.deleteUser(selectedUser._id);

      setModal(null);
      setSelectedUser(null);
      setSuccessMessage('User deleted successfully.');
      setRefreshKey((previous) => previous + 1);
    } catch (requestError) {
      setActionError(getErrorMessage(requestError));
    } finally {
      setIsDeleting(false);
    }
  };

  const startIndex =
    pagination.totalUsers === 0
      ? 0
      : (pagination.currentPage - 1) * pagination.pageSize + 1;

  const endIndex = Math.min(
    pagination.currentPage * pagination.pageSize,
    pagination.totalUsers,
  );

  const hasActiveFilters = Boolean(
    filters.search || filters.role || filters.status,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <UsersIcon size={23} className="text-indigo-600" />
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              User management
            </h1>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Manage user accounts, permissions and account status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setRefreshKey((previous) => previous + 1)}
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={isLoading ? 'animate-spin' : ''}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => openModal('create')}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            <Plus size={18} />
            Add user
          </button>
        </div>
      </div>

      {successMessage && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700"
        >
          {successMessage}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-4 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
        >
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setRefreshKey((previous) => previous + 1)}
            className="shrink-0 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      <UserFilters
        filters={filters}
        onFilterChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">
              All users
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {isLoading
                ? 'Loading user accounts...'
                : `${pagination.totalUsers} user account${pagination.totalUsers === 1 ? '' : 's'} found`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="user-page-size"
              className="whitespace-nowrap text-xs font-medium text-slate-500"
            >
              Rows per page
            </label>

            <select
              id="user-page-size"
              value={pageSize}
              onChange={(event) => {
                setPageSize(Number(event.target.value));
                setPage(1);
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-500"
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3">
            <RefreshCw
              size={27}
              className="animate-spin text-indigo-600"
            />
            <p className="text-sm text-slate-500">
              Loading users...
            </p>
          </div>
        ) : (
          <UserTable
            users={users}
            sorting={sorting}
            onSort={handleSort}
            onView={(user) => openModal('view', user)}
            onEdit={(user) => openModal('edit', user)}
            onDelete={(user) => openModal('delete', user)}
            currentUserId={currentUserId}
          />
        )}

        {!isLoading && !error && (
          <div className="flex flex-col gap-4 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              Showing <span className="font-semibold text-slate-700">{startIndex}</span>
              {' '}to <span className="font-semibold text-slate-700">{endIndex}</span>
              {' '}of <span className="font-semibold text-slate-700">{pagination.totalUsers}</span>
              {' '}users
              {hasActiveFilters && ' (filtered results)'}
            </p>

            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <span className="text-xs font-medium text-slate-500">
                Page {pagination.currentPage} of {Math.max(pagination.totalPages, 1)}
              </span>

              <button
                type="button"
                onClick={() => setPage((previous) => Math.max(1, previous - 1))}
                disabled={page <= 1}
                aria-label="Previous page"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowLeft size={15} />
                Previous
              </button>

              <button
                type="button"
                onClick={() => setPage((previous) => previous + 1)}
                disabled={page >= pagination.totalPages}
                aria-label="Next page"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        )}
      </section>

      {(modal === 'create' || modal === 'edit') && (
        <UserFormModal
          user={modal === 'edit' ? selectedUser : null}
          currentUserId={currentUserId}
          onSubmit={handleSaveUser}
          onClose={closeModal}
          isSubmitting={isSubmitting}
          error={actionError}
        />
      )}

      {modal === 'delete' && (
        <DeleteUserModal
          user={selectedUser}
          onConfirm={handleDeleteUser}
          onClose={closeModal}
          isDeleting={isDeleting}
          error={actionError}
        />
      )}

      {modal === 'view' && (
        <UserDetailsModal
          user={selectedUser}
          onClose={closeModal}
        />
      )}
    </div>
  );
}

export default Users;
