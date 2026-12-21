import Link from "next/link";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";

const menuItems = [
  { name: "Overview", href: "/recruiter/dashboard" },
  { name: "Company Profile", href: "/recruiter/company" },
  { name: "Post a Job", href: "/recruiter/jobs/create" },
  { name: "Manage Jobs", href: "/recruiter/jobs" },
  { name: "Applications", href: "/recruiter/applications" },
  { name: "Candidates", href: "/recruiter/candidates" },
  { name: "Interviews", href: "/recruiter/interviews" },
  { name: "Analytics", href: "/recruiter/analytics" },
];

export default async function RecruiterDashboardPage() {
  const result = await requireRole(["recruiter"]);

  if (!result.authorized) {
    if (result.status === 401) redirect("/login");
    redirect("/");
  }

  const user = result.user;

  const stats = [
    {
      title: "Total Jobs",
      value: "0",
      icon: "💼",
      description: "All posted jobs",
    },
    {
      title: "Active Jobs",
      value: "0",
      icon: "📢",
      description: "Currently hiring",
    },
    {
      title: "Applications",
      value: "0",
      icon: "📄",
      description: "Total applications",
    },
    {
      title: "Candidates",
      value: "0",
      icon: "👥",
      description: "Total candidates",
    },
  ];

  return (
    <main className="min-h-screen bg-background">
      {/* Dashboard Header */}
      <section className="border-b border-border bg-surface px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-primary">RECRUITER PANEL</p>

            <h1 className="mt-1 text-xl font-bold text-text sm:text-2xl">
              Welcome, {user.name}!
            </h1>

            <p className="mt-1 text-xs text-text-muted">
              Manage your hiring activities from one place.
            </p>
          </div>

          <Link
            href="/recruiter/jobs/create"
            className="rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-primary-hover"
          >
            + Post New Job
          </Link>
        </div>
      </section>

      {/* Horizontal Navigation */}
      <section className="border-b border-border bg-surface px-3 sm:px-6 lg:px-8">
        <nav className="flex gap-1 overflow-x-auto">
          {menuItems.map((item) => {
            const isActive = item.href === "/recruiter/dashboard";

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`shrink-0 border-b-2 px-4 py-3 text-xs font-semibold transition ${
                  isActive
                    ? "border-primary text-primary"
                    : "border-transparent text-text-muted hover:text-primary"
                }`}
              >
                {item.name}
              </Link>
            );
          })}
        </nav>
      </section>

      {/* Main Dashboard Content */}
      <section className="w-full px-3 py-5 sm:px-6 lg:px-8">
        {/* Statistics */}
        <div className="mb-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-text">
              Dashboard Overview
            </h2>

            <span className="text-[11px] text-text-muted">
              Your hiring summary
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.title}
                className="rounded-lg border border-border bg-surface p-4 shadow-sm transition hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-text-muted">
                    {stat.title}
                  </p>

                  <span className="text-xl">{stat.icon}</span>
                </div>

                <h3 className="mt-3 text-2xl font-bold text-text">
                  {stat.value}
                </h3>

                <p className="mt-1 text-[11px] text-text-muted">
                  {stat.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Main Sections */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          {/* Recent Jobs */}
          <div className="overflow-hidden rounded-lg border border-border bg-surface xl:col-span-2">
            <div className="flex items-center justify-between border-b border-border px-4 py-4">
              <div>
                <h2 className="text-sm font-bold text-text">
                  Recent Job Postings
                </h2>

                <p className="mt-1 text-[11px] text-text-muted">
                  Manage your latest job openings
                </p>
              </div>

              <Link
                href="/recruiter/jobs"
                className="text-xs font-semibold text-primary hover:underline"
              >
                View All →
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-background">
                  <tr>
                    <th className="px-4 py-3 text-[11px] font-semibold text-text-muted">
                      Job Title
                    </th>
                    <th className="px-4 py-3 text-[11px] font-semibold text-text-muted">
                      Applications
                    </th>
                    <th className="px-4 py-3 text-[11px] font-semibold text-text-muted">
                      Status
                    </th>
                  </tr>
                </thead>

                <tbody>
                  <tr>
                    <td colSpan={3} className="px-4 py-12 text-center">
                      <div className="text-3xl">💼</div>

                      <p className="mt-3 text-sm font-semibold text-text">
                        No Jobs Posted Yet
                      </p>

                      <p className="mt-1 text-xs text-text-muted">
                        Start hiring by publishing your first job.
                      </p>

                      <Link
                        href="/recruiter/jobs/create"
                        className="mt-4 inline-block rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover"
                      >
                        Post Your First Job
                      </Link>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="rounded-lg border border-border bg-surface">
            <div className="border-b border-border px-4 py-4">
              <h2 className="text-sm font-bold text-text">Quick Actions</h2>

              <p className="mt-1 text-[11px] text-text-muted">
                Frequently used options
              </p>
            </div>

            <div className="space-y-2 p-3">
              {[
                {
                  title: "Post a New Job",
                  description: "Create a job opening",
                  icon: "➕",
                  href: "/recruiter/jobs/create",
                },
                {
                  title: "Manage Applications",
                  description: "Review candidate applications",
                  icon: "📄",
                  href: "/recruiter/applications",
                },
                {
                  title: "Company Profile",
                  description: "Update company information",
                  icon: "🏢",
                  href: "/recruiter/company",
                },
                {
                  title: "View Candidates",
                  description: "Explore job candidates",
                  icon: "👥",
                  href: "/recruiter/candidates",
                },
              ].map((action) => (
                <Link
                  key={action.title}
                  href={action.href}
                  className="flex items-center gap-3 rounded-lg border border-border p-3 transition hover:border-primary hover:bg-primary-light"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-light text-lg">
                    {action.icon}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold text-text">
                      {action.title}
                    </span>

                    <span className="mt-1 block text-[10px] text-text-muted">
                      {action.description}
                    </span>
                  </span>

                  <span className="text-sm text-text-muted">→</span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Getting Started */}
        <div className="mt-5 rounded-lg border border-border bg-surface p-5">
          <h2 className="text-sm font-bold text-text">
            Welcome to JobNexa Hiring!
          </h2>

          <p className="mt-2 text-xs leading-6 text-text-muted">
            Complete your company profile, publish job openings and connect with
            talented candidates. Manage your entire hiring process directly from
            your dashboard.
          </p>
        </div>
      </section>
    </main>
  );
}
