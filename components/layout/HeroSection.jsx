const featuredJobs = [
  {
    company: "Google",
    role: "Frontend Developer",
    location: "Remote",
    salary: "₹12 - 18 LPA",
    type: "Full Time",
    logo: "G",
    color: "bg-blue-100 text-blue-700",
  },
  {
    company: "Microsoft",
    role: "UI/UX Designer",
    location: "Bangalore",
    salary: "₹8 - 14 LPA",
    type: "Hybrid",
    logo: "M",
    color: "bg-indigo-100 text-indigo-700",
  },
  {
    company: "Amazon",
    role: "Full Stack Developer",
    location: "Ahmedabad",
    salary: "₹10 - 16 LPA",
    type: "Full Time",
    logo: "A",
    color: "bg-orange-100 text-orange-700",
  },
];

export default function HeroSection() {
  return (
    <section className="bg-background">
      <div className="mx-auto w-full px-3 py-5 sm:px-5 lg:px-8 lg:py-7">
        <div className="grid items-center gap-6 lg:grid-cols-2 lg:gap-8">
          {/* Left Content */}
          <div>
            <span className="inline-flex items-center gap-2 rounded-md bg-primary-light px-3 py-1.5 text-xs font-semibold text-primary">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              Your Career, Your Future
            </span>

            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-text sm:text-4xl">
              Find Your Dream Job
              <span className="block text-primary">Build Your Future.</span>
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-6 text-text-muted">
              Discover great career opportunities, connect with top companies
              and find the right job for your skills.
            </p>

            {/* Search */}
            <div className="mt-5 rounded-xl border border-border bg-surface p-2 shadow-sm">
              <div className="grid gap-2 sm:grid-cols-[1fr_0.8fr_auto]">
                <div className="flex min-w-0 items-center gap-2 rounded-lg bg-background px-3 py-3">
                  <span className="text-lg text-primary">⌕</span>
                  <input
                    type="text"
                    placeholder="Job title or skills"
                    className="w-full min-w-0 bg-transparent text-sm text-text outline-none placeholder:text-text-muted"
                  />
                </div>

                <div className="flex min-w-0 items-center gap-2 rounded-lg bg-background px-3 py-3">
                  <span className="text-base text-primary">⌖</span>
                  <input
                    type="text"
                    placeholder="Location"
                    className="w-full min-w-0 bg-transparent text-sm text-text outline-none placeholder:text-text-muted"
                  />
                </div>

                <button
                  type="button"
                  className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover"
                >
                  Search Jobs
                </button>
              </div>
            </div>

            {/* Trending */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-text">Popular:</span>

              {["React", "Remote", "UI/UX", "Node.js"].map((item) => (
                <span
                  key={item}
                  className="cursor-pointer rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs text-text-muted transition hover:border-primary hover:text-primary"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* Right Content */}
          <div className="rounded-xl border border-border bg-surface p-3 shadow-sm sm:p-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-primary">
                  Top Opportunities
                </p>
                <h2 className="text-lg font-bold text-text">Featured Jobs</h2>
              </div>

              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-light text-lg">
                💼
              </span>
            </div>

            <div className="space-y-2">
              {featuredJobs.map((job) => (
                <div
                  key={job.company}
                  className="flex items-center gap-3 rounded-lg border border-border bg-background p-3 transition hover:border-primary/40 hover:shadow-sm"
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-base font-bold ${job.color}`}
                  >
                    {job.logo}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-bold text-text">
                      {job.role}
                    </h3>

                    <p className="mt-0.5 truncate text-xs text-text-muted">
                      {job.company} · {job.location}
                    </p>

                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-primary">
                        {job.salary}
                      </span>
                      <span className="rounded bg-primary-light px-1.5 py-0.5 text-[10px] font-medium text-primary">
                        {job.type}
                      </span>
                    </div>
                  </div>

                  <span className="text-base text-text-muted">→</span>
                </div>
              ))}
            </div>

            <div className="mt-3 flex items-center justify-between rounded-lg bg-primary px-4 py-3 text-white">
              <div>
                <p className="text-[11px] text-white/80">
                  Ready for your next step?
                </p>
                <p className="text-sm font-bold">Explore New Opportunities</p>
              </div>
              <span className="text-2xl">🚀</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
