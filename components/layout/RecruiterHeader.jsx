"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const menuItems = [
  {
    name: "Overview",
    href: "/recruiter/dashboard",
    subtitle: "Manage your hiring activities from one place.",
  },
  {
    name: "Company Profile",
    href: "/recruiter/company",
    subtitle: "Manage your company information and public profile.",
  },
  {
    name: "Post a Job",
    href: "/recruiter/jobs/create",
    subtitle: "Create a new job opening and find talented candidates.",
  },
  {
    name: "Manage Jobs",
    href: "/recruiter/jobs",
    subtitle: "View and manage all your job postings.",
  },
  {
    name: "Applications",
    href: "/recruiter/applications",
    subtitle: "Review and manage candidate applications.",
  },
  {
    name: "Candidates",
    href: "/recruiter/candidates",
    subtitle: "Explore and manage job candidates.",
  },
  {
    name: "Interviews",
    href: "/recruiter/interviews",
    subtitle: "Manage candidate interviews and schedules.",
  },
  {
    name: "Analytics",
    href: "/recruiter/analytics",
    subtitle: "Track and analyze your hiring performance.",
  },
];

export default function RecruiterHeader({ userName }) {
  const pathname = usePathname();

  const activeItem =
    menuItems.find((item) => item.href === pathname) ||
    (pathname.startsWith("/recruiter/jobs/edit/")
      ? menuItems.find((item) => item.name === "Post a Job")
      : /^\/recruiter\/jobs\/[^/]+$/.test(pathname)
        ? menuItems.find((item) => item.name === "Manage Jobs")
        : menuItems[0]);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface shadow-sm">
      {/* Header Information */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div>
          <p className="text-[10px] font-bold tracking-wider text-primary">
            RECRUITER PANEL
          </p>

          <h1 className="mt-1 text-lg font-bold text-primary sm:text-xl">
            {activeItem.name === "Overview"
              ? `Welcome, ${userName}!`
              : activeItem.name}
          </h1>

          <p className="mt-1 text-[11px] text-text-muted">
            {activeItem.subtitle}
          </p>
        </div>

        <Link
          href="/recruiter/jobs/create"
          className="rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-primary-hover"
        >
          + Post New Job
        </Link>
      </div>

      {/* Navigation */}
      <div className="border-t border-border px-3 sm:px-6 lg:px-8">
        <nav className="flex gap-1 overflow-x-auto">
          {menuItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.name === "Post a Job" &&
                (pathname === "/recruiter/jobs/create" ||
                  pathname.startsWith("/recruiter/jobs/edit/"))) ||
              (item.name === "Manage Jobs" &&
                /^\/recruiter\/jobs\/[^/]+$/.test(pathname) &&
                pathname !== "/recruiter/jobs/create");

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`shrink-0 border-b-2 px-4 py-3 text-xs font-semibold transition-colors ${
                  isActive
                    ? "border-primary text-primary"
                    : "border-transparent text-text-muted hover:border-primary/40 hover:text-primary"
                }`}
              >
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
