const companies = [
  {
    id: 1,
    name: "Google",
    industry: "Technology",
    location: "Bangalore",
    jobs: "120+ Jobs",
    logo: "G",
    color: "bg-blue-100 text-blue-700",
  },
  {
    id: 2,
    name: "Microsoft",
    industry: "Software & IT",
    location: "Hyderabad",
    jobs: "85+ Jobs",
    logo: "M",
    color: "bg-indigo-100 text-indigo-700",
  },
  {
    id: 3,
    name: "Amazon",
    industry: "E-commerce",
    location: "Mumbai",
    jobs: "95+ Jobs",
    logo: "A",
    color: "bg-orange-100 text-orange-700",
  },
  {
    id: 4,
    name: "Adobe",
    industry: "Design & Software",
    location: "Noida",
    jobs: "45+ Jobs",
    logo: "A",
    color: "bg-red-100 text-red-700",
  },
  {
    id: 5,
    name: "Infosys",
    industry: "IT Services",
    location: "Pune",
    jobs: "110+ Jobs",
    logo: "I",
    color: "bg-sky-100 text-sky-700",
  },
  {
    id: 6,
    name: "TCS",
    industry: "Consulting & IT",
    location: "Ahmedabad",
    jobs: "150+ Jobs",
    logo: "T",
    color: "bg-purple-100 text-purple-700",
  },
];

export default function TopCompanies() {
  return (
    <section className="bg-background px-3 py-6 sm:px-5 lg:px-8">
      <div className="mx-auto w-full">
        {/* Section Header */}
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">
              Trusted Employers
            </p>
            <h2 className="mt-1 text-xl font-bold text-text sm:text-2xl">
              Top Companies Hiring
            </h2>
          </div>

          <button
            type="button"
            className="text-xs font-semibold text-primary hover:underline sm:text-sm"
          >
            View All →
          </button>
        </div>

        {/* Company Grid */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {companies.map((company) => (
            <article
              key={company.id}
              className="group rounded-xl border border-border bg-surface p-3 transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md sm:p-4"
            >
              <div className="flex items-center gap-2.5">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-lg font-bold ${company.color}`}
                >
                  {company.logo}
                </div>

                <div className="min-w-0">
                  <h3 className="truncate text-sm font-bold text-text group-hover:text-primary">
                    {company.name}
                  </h3>
                  <p className="truncate text-[11px] text-text-muted">
                    {company.industry}
                  </p>
                </div>
              </div>

              <div className="mt-3 border-t border-border pt-2.5">
                <p className="truncate text-xs text-text-muted">
                  📍 {company.location}
                </p>

                <p className="mt-1 text-xs font-bold text-primary">
                  {company.jobs}
                </p>
              </div>

              <button
                type="button"
                className="mt-3 w-full rounded-lg border border-primary/30 py-2 text-xs font-semibold text-primary transition hover:bg-primary hover:text-white"
              >
                View Company →
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
