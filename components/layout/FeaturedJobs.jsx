const featuredJobs = [
  {
    id: 1,
    company: "Google",
    role: "Frontend Developer",
    location: "Ahmedabad",
    salary: "₹8 - 12 LPA",
    experience: "1-3 Years",
    type: "Full Time",
    logo: "G",
    color: "bg-blue-100 text-blue-700",
    posted: "2 days ago",
  },
  {
    id: 2,
    company: "Microsoft",
    role: "UI/UX Designer",
    location: "Bangalore",
    salary: "₹6 - 10 LPA",
    experience: "2-4 Years",
    type: "Hybrid",
    logo: "M",
    color: "bg-indigo-100 text-indigo-700",
    posted: "1 day ago",
  },
  {
    id: 3,
    company: "Amazon",
    role: "Full Stack Developer",
    location: "Remote",
    salary: "₹10 - 15 LPA",
    experience: "2-5 Years",
    type: "Full Time",
    logo: "A",
    color: "bg-orange-100 text-orange-700",
    posted: "3 days ago",
  },
  {
    id: 4,
    company: "Adobe",
    role: "Product Designer",
    location: "Pune",
    salary: "₹7 - 11 LPA",
    experience: "1-3 Years",
    type: "Part Time",
    logo: "A",
    color: "bg-red-100 text-red-700",
    posted: "Today",
  },
  {
    id: 5,
    company: "Infosys",
    role: "Backend Developer",
    location: "Ahmedabad",
    salary: "₹5 - 8 LPA",
    experience: "Fresher",
    type: "Full Time",
    logo: "I",
    color: "bg-sky-100 text-sky-700",
    posted: "Today",
  },
  {
    id: 6,
    company: "TCS",
    role: "Data Analyst",
    location: "Mumbai",
    salary: "₹4 - 7 LPA",
    experience: "0-2 Years",
    type: "Full Time",
    logo: "T",
    color: "bg-purple-100 text-purple-700",
    posted: "Yesterday",
  },
];

export default function FeaturedJobs() {
  return (
    <section className="bg-background px-3 py-6 sm:px-5 lg:px-8">
      <div className="mx-auto w-full">
        {/* Header */}
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">
              Latest Opportunities
            </p>
            <h2 className="mt-1 text-xl font-bold text-text sm:text-2xl">
              Featured Jobs
            </h2>
          </div>

          <button
            type="button"
            className="text-xs font-semibold text-primary hover:underline sm:text-sm"
          >
            View All →
          </button>
        </div>

        {/* Job Grid */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {featuredJobs.map((job) => (
            <article
              key={job.id}
              className="rounded-xl border border-border bg-surface p-4 transition hover:border-primary/40 hover:shadow-md"
            >
              {/* Company */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-lg font-bold ${job.color}`}
                  >
                    {job.logo}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-xs text-text-muted">
                      {job.company}
                    </p>
                    <h3 className="mt-0.5 truncate text-sm font-bold text-text">
                      {job.role}
                    </h3>
                  </div>
                </div>

                <button
                  type="button"
                  aria-label={`Save ${job.role}`}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border text-text-muted transition hover:border-primary hover:text-primary"
                >
                  ♡
                </button>
              </div>

              {/* Job Details */}
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-md bg-background px-2 py-1 text-xs text-text-muted">
                  📍 {job.location}
                </span>

                <span className="rounded-md bg-background px-2 py-1 text-xs text-text-muted">
                  💼 {job.type}
                </span>

                <span className="rounded-md bg-background px-2 py-1 text-xs text-text-muted">
                  🎓 {job.experience}
                </span>
              </div>

              {/* Salary and Posted */}
              <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                <div>
                  <p className="text-sm font-bold text-primary">{job.salary}</p>
                  <p className="mt-0.5 text-[11px] text-text-muted">
                    {job.posted}
                  </p>
                </div>

                <button
                  type="button"
                  className="rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover"
                >
                  View Details →
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
