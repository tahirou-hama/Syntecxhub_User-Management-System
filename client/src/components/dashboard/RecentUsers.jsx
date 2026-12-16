import { ArrowRight, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

function StatusBadge({ status }) {
  const styles = {
    active: 'bg-emerald-50 text-emerald-700',
    inactive: 'bg-slate-100 text-slate-600',
    suspended: 'bg-red-50 text-red-700',
  };

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${styles[status] || styles.inactive}`}>
      {status}
    </span>
  );
}

function RecentUsers({ users }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:px-6">
        <div>
          <h2 className="font-semibold text-slate-900">Recent users</h2>
          <p className="mt-1 text-sm text-slate-500">
            The latest registered accounts.
          </p>
        </div>

        <Link
          to="/users"
          className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
        >
          View all
          <ArrowRight size={16} />
        </Link>
      </div>

      {users.length === 0 ? (
        <div className="flex flex-col items-center px-6 py-12 text-center">
          <Users size={32} className="text-slate-300" />
          <p className="mt-3 font-medium text-slate-700">No users yet</p>
          <p className="mt-1 text-sm text-slate-500">
            Registered accounts will appear here.
          </p>
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-4 font-semibold">User</th>
                  <th className="px-6 py-4 font-semibold">Role</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Joined</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {users.map((user) => (
                  <tr key={user._id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-800">
                        {user.firstName} {user.lastName}
                      </div>
                      <div className="mt-1 text-xs text-slate-500">
                        {user.email}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span className="text-sm capitalize text-slate-600">
                        {user.role}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <StatusBadge status={user.status} />
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-slate-100 md:hidden">
            {users.map((user) => (
              <div key={user._id} className="space-y-3 px-5 py-4">
                <div>
                  <p className="font-medium text-slate-800">
                    {user.firstName} {user.lastName}
                  </p>
                  <p className="mt-1 break-all text-xs text-slate-500">
                    {user.email}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs capitalize text-slate-500">
                    {user.role}
                  </span>
                  <StatusBadge status={user.status} />
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

export default RecentUsers;
