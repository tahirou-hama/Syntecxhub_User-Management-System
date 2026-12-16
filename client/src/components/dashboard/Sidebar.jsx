import { LayoutDashboard, Users, Settings, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const navigation = [
  {
    label: 'Dashboard',
    path: '/dashboard',
    icon: LayoutDashboard,
  },
];

function Sidebar({ open, onClose }) {
  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-800 bg-slate-950 text-white transition-transform duration-300 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-slate-800 px-6">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Nexora</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              User Management Platform
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-4 py-6">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
            Workspace
          </p>

          <nav className="space-y-2">
            {navigation.map(({ label, path, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-950/30'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <Icon size={19} />
                {label}
              </NavLink>
            ))}

            <div
              title="Available in the next development milestone"
              className="flex cursor-not-allowed items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-600"
            >
              <Users size={19} />
              User management
              <span className="ml-auto text-[10px] uppercase tracking-wide">
                Soon
              </span>
            </div>

            <div
              title="Available in a future milestone"
              className="flex cursor-not-allowed items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-600"
            >
              <Settings size={19} />
              Settings
            </div>
          </nav>
        </div>

        <div className="mt-auto border-t border-slate-800 px-6 py-5">
          <p className="text-xs text-slate-500">
            Nexora · User Management
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Manage people. Empower teams.
          </p>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
