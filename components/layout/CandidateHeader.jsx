"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const menuItems = [
  {
    name: "Overview",
    href: "/candidate/dashboard",
    subtitle: "Manage your career activities from one place.",
  },
  {
    name: "My Profile",
    href: "/candidate/profile",
    subtitle: "Manage your professional information and resume.",
  },
  {
    name: "Find Jobs",
    href: "/jobs",
    subtitle: "Explore new career opportunities and find your dream job.",
  },
  {
    name: "Applications",
    href: "/candidate/applications",
    subtitle: "Track and manage your submitted job applications.",
  },
  {
    name: "Saved Jobs",
    href: "/candidate/saved-jobs",
    subtitle: "View and manage your saved job opportunities.",
  },
  {
    name: "Interviews",
    href: "/candidate/interviews",
    subtitle: "View your upcoming interviews and schedules.",
  },
  {
    name: "Settings",
    href: "/candidate/settings",
    subtitle: "Manage your account settings and preferences.",
  },
];

export default function CandidateHeader({ userName }) {
  const pathname = usePathname();

  const activeItem =
    menuItems.find((item) => item.href === pathname) ||
    (pathname.startsWith("/jobs/")
      ? menuItems.find((item) => item.name === "Find Jobs")
      : menuItems[0]);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface shadow-sm">
      {/* Header Information */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div>
          <p className="text-[10px] font-bold tracking-wider text-primary">
            CANDIDATE PANEL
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
          href="/jobs"
          className="rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-primary-hover"
        >
          Explore Jobs
        </Link>
      </div>

      {/* Navigation */}
      <div className="border-t border-border px-3 sm:px-6 lg:px-8">
        <nav className="flex gap-1 overflow-x-auto">
          {menuItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.name === "Find Jobs" && pathname.startsWith("/jobs/"));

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
