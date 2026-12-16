import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';

function Unauthorized() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
      <section className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <ShieldAlert className="mx-auto mb-5 text-amber-500" size={44} />

        <h1 className="text-2xl font-bold text-slate-900">
          Access restricted
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-500">
          Your account does not have administrator permissions to access this
          workspace.
        </p>

        <Link
          to="/login"
          className="mt-7 inline-flex rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Return to login
        </Link>
      </section>
    </main>
  );
}

export default Unauthorized;
