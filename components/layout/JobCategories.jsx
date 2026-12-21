const categories = [
  {
    name: "Development",
    jobs: "1,250+",
    icon: "💻",
    color: "bg-blue-50",
  },
  {
    name: "Design",
    jobs: "850+",
    icon: "🎨",
    color: "bg-purple-50",
  },
  {
    name: "Marketing",
    jobs: "720+",
    icon: "📢",
    color: "bg-orange-50",
  },
  {
    name: "Finance",
    jobs: "540+",
    icon: "💰",
    color: "bg-green-50",
  },
  {
    name: "Human Resources",
    jobs: "420+",
    icon: "👥",
    color: "bg-pink-50",
  },
  {
    name: "Sales",
    jobs: "680+",
    icon: "📈",
    color: "bg-yellow-50",
  },
  {
    name: "Customer Support",
    jobs: "390+",
    icon: "🎧",
    color: "bg-cyan-50",
  },
  {
    name: "Data Science",
    jobs: "610+",
    icon: "📊",
    color: "bg-indigo-50",
  },
];

export default function JobCategories() {
  return (
    <section className="bg-background px-3 py-6 sm:px-5 lg:px-8">
      <div className="mx-auto w-full">
        {/* Section Header */}
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">
              Explore Opportunities
            </p>
            <h2 className="mt-1 text-xl font-bold text-text sm:text-2xl">
              Browse by Category
            </h2>
          </div>

          <button
            type="button"
            className="text-xs font-semibold text-primary transition hover:underline sm:text-sm"
          >
            View All →
          </button>
        </div>

        {/* Category Grid */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4">
          {categories.map((category) => (
            <div
              key={category.name}
              className="group flex items-center gap-3 rounded-xl border border-border bg-surface p-3 transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md sm:p-4"
            >
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-xl ${category.color}`}
              >
                {category.icon}
              </div>

              <div className="min-w-0">
                <h3 className="truncate text-sm font-bold text-text transition group-hover:text-primary">
                  {category.name}
                </h3>

                <p className="mt-1 text-xs text-text-muted">
                  {category.jobs} Jobs
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
