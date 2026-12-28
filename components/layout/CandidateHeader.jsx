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
    name: "Notifications",
    href: "/candidate/notifications",
    subtitle: "View your latest notifications and updates.",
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
    menuItems.find((item) => item.href === pathname) || menuItems[0];

  return (
    <>
      {/* Header Information */}
      <header className="relative z-40 border-b border-border bg-surface shadow-sm">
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
        </div>
      </header>

      {/* Sticky Navigation */}
      <div className="sticky top-16 z-[90] border-b border-border bg-surface px-3 shadow-sm sm:px-6 lg:px-8">
        <nav className="flex gap-1 overflow-x-auto">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;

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
    </>
  );
}
