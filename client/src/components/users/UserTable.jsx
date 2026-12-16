import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Eye,
  Pencil,
  ShieldCheck,
  Trash2,
  UserRound,
} from 'lucide-react';

const statusStyles = {
  active: 'bg-emerald-50 text-emerald-700',
  inactive: 'bg-slate-100 text-slate-600',
  suspended: 'bg-red-50 text-red-700',
};

function UserAvatar({ user }) {
  const initials = `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase();

  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-sm font-bold text-indigo-700">
      {initials || <UserRound size={18} />}
    </div>
  );
}

function RoleBadge({ role }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold capitalize ${
      role === 'admin'
        ? 'bg-violet-50 text-violet-700'
        : 'bg-slate-100 text-slate-600'
    }`}>
      {role === 'admin' && <ShieldCheck size={13} />}
      {role === 'admin' ? 'Administrator' : 'User'}
    </span>
  );
}

function StatusBadge({ status }) {
  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${
      statusStyles[status] || statusStyles.inactive
    }`}>
      {status}
    </span>
  );
}

function SortButton({ field, label, sorting, onSort }) {
  const active = sorting.sortBy === field;

  const Icon = !active
    ? ArrowUpDown
    : sorting.order === 'asc'
      ? ArrowUp
      : ArrowDown;

  return (
    <button
      type="button"
      onClick={() => onSort(field)}
      className="inline-flex items-center gap-1.5 transition hover:text-indigo-600"
      aria-label={`Sort by ${label}`}
    >
      {label}
      <Icon size={14} className={active ? 'text-indigo-600' : ''} />
    </button>
  );
}

function UserActions({ user, onView, onEdit, onDelete, isCurrentUser }) {
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={() => onView(user)}
        aria-label={`View ${user.firstName} ${user.lastName}`}
        title="View user"
        className="rounded-lg p-2 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
      >
        <Eye size={17} />
      </button>

      <button
        type="button"
        onClick={() => onEdit(user)}
        aria-label={`Edit ${user.firstName} ${user.lastName}`}
        title="Edit user"
        className="rounded-lg p-2 text-slate-500 transition hover:bg-amber-50 hover:text-amber-600"
      >
        <Pencil size={17} />
      </button>

      <button
        type="button"
        onClick={() => onDelete(user)}
        disabled={isCurrentUser}
        aria-label={`Delete ${user.firstName} ${user.lastName}`}
        title={isCurrentUser ? 'You cannot delete your own account' : 'Delete user'}
        className="rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-slate-500"
      >
        <Trash2 size={17} />
      </button>
    </div>
  );
}

function UserTable({
  users,
  sorting,
  onSort,
  onView,
  onEdit,
  onDelete,
  currentUserId,
}) {
  if (users.length === 0) {
    return (
      <div className="flex flex-col items-center px-6 py-16 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
          <UserRound size={27} />
        </div>
        <h3 className="mt-4 font-semibold text-slate-800">
          No users found
        </h3>
        <p className="mt-1 max-w-sm text-sm text-slate-500">
          Try adjusting your search or filters, or create a new user account.
        </p>
      </div>
    );
  }

  const renderActions = (user) => (
    <UserActions
      user={user}
      onView={onView}
      onEdit={onEdit}
      onDelete={onDelete}
      isCurrentUser={user._id === currentUserId}
    />
  );

  return (
    <div>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left">
          <thead className="border-y border-slate-100 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-6 py-4 font-semibold">
                <SortButton field="firstName" label="User" sorting={sorting} onSort={onSort} />
              </th>
              <th className="px-6 py-4 font-semibold">
                <SortButton field="role" label="Role" sorting={sorting} onSort={onSort} />
              </th>
              <th className="px-6 py-4 font-semibold">
                <SortButton field="status" label="Status" sorting={sorting} onSort={onSort} />
              </th>
              <th className="px-6 py-4 font-semibold">
                <SortButton field="createdAt" label="Joined" sorting={sorting} onSort={onSort} />
              </th>
              <th className="px-6 py-4 text-right font-semibold">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {users.map((user) => (
              <tr key={user._id} className="transition hover:bg-slate-50/70">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <UserAvatar user={user} />
                    <div className="min-w-0">
                      <p className="font-medium text-slate-800">
                        {user.firstName} {user.lastName}
                      </p>
                      <p className="mt-1 truncate text-xs text-slate-500">
                        {user.email}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-6 py-4">
                  <RoleBadge role={user.role} />
                </td>

                <td className="px-6 py-4">
                  <StatusBadge status={user.status} />
                </td>

                <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">
                  {new Date(user.createdAt).toLocaleDateString()}
                </td>

                <td className="px-6 py-4">
                  <div className="flex justify-end">
                    {renderActions(user)}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-slate-100 md:hidden">
        {users.map((user) => (
          <article key={user._id} className="space-y-4 px-5 py-5">
            <div className="flex items-start gap-3">
              <UserAvatar user={user} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-slate-800">
                  {user.firstName} {user.lastName}
                </p>
                <p className="mt-1 break-all text-xs text-slate-500">
                  {user.email}
                </p>
              </div>
              {renderActions(user)}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <RoleBadge role={user.role} />
              <StatusBadge status={user.status} />
            </div>

            <p className="text-xs text-slate-500">
              Joined {new Date(user.createdAt).toLocaleDateString()}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}

export default UserTable;
