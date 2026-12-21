const stats = [
  {
    value: "10K+",
    label: "Active Jobs",
    icon: "💼",
  },
  {
    value: "2.5K+",
    label: "Companies",
    icon: "🏢",
  },
  {
    value: "50K+",
    label: "Job Seekers",
    icon: "👥",
  },
  {
    value: "8K+",
    label: "Successful Hires",
    icon: "🎯",
  },
];

export default function StatsSection() {
  return (
    <section className="border-y border-border bg-surface px-3 py-6 sm:px-5 lg:px-8">
      <div className="mx-auto grid w-full grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="flex items-center gap-3 rounded-lg p-3 transition hover:bg-primary-light"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-light text-xl">
              {stat.icon}
            </div>

            <div>
              <h3 className="text-xl font-extrabold text-primary">
                {stat.value}
              </h3>
              <p className="text-xs font-medium text-text-muted">
                {stat.label}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
