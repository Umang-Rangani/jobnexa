"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const menuItems = [
  {
    name: "Overview",
    href: "/admin/dashboard",
    subtitle: "Manage your JobNexa platform from one place.",
  },
  {
    name: "Manage Jobs",
    href: "/admin/jobs",
    subtitle: "Review, approve and manage job postings.",
  },
  {
    name: "Users",
    href: "/admin/users",
    subtitle: "Manage candidates, recruiters and platform users.",
  },
  {
    name: "Companies",
    href: "/admin/companies",
    subtitle: "View and manage registered companies.",
  },
  {
    name: "Applications",
    href: "/admin/applications",
    subtitle: "Monitor applications across the platform.",
  },
  {
    name: "Settings",
    href: "/admin/settings",
    subtitle: "Manage platform settings and preferences.",
  },
];

export default function AdminHeader({ userName }) {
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
              ADMIN PANEL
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
            href="/admin/jobs"
            className="rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-primary-hover"
          >
            Review Pending Jobs
          </Link>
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
