function StatCard({ title, value, icon: Icon, description, iconColor }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {value.toLocaleString()}
          </p>
          <p className="mt-2 text-xs text-slate-500">{description}</p>
        </div>

        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${iconColor}`}>
          <Icon size={23} />
        </div>
      </div>
    </article>
  );
}

export default StatCard;
