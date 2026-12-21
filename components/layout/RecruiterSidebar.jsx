"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const menuItems = [
  { name: "Overview", href: "/recruiter/dashboard", icon: "📊" },
  { name: "Company Profile", href: "/recruiter/company", icon: "🏢" },
  { name: "Post a Job", href: "/recruiter/jobs/create", icon: "➕" },
  { name: "Manage Jobs", href: "/recruiter/jobs", icon: "💼" },
  { name: "Applications", href: "/recruiter/applications", icon: "📄" },
  { name: "Candidates", href: "/recruiter/candidates", icon: "👥" },
  { name: "Interviews", href: "/recruiter/interviews", icon: "📅" },
  { name: "Analytics", href: "/recruiter/analytics", icon: "📈" },
  { name: "Settings", href: "/recruiter/settings", icon: "⚙️" },
];

export default function RecruiterSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-full rounded-xl border border-border bg-surface p-3 lg:sticky lg:top-20 lg:w-64 lg:self-start">
      <div className="mb-4 border-b border-border px-3 pb-4">
        <h2 className="font-bold text-text">Recruiter Panel</h2>
        <p className="mt-1 text-xs text-text-muted">
          Manage your hiring activities
        </p>
      </div>

      <nav className="flex gap-2 overflow-x-auto lg:flex-col">
        {menuItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/recruiter/dashboard" &&
              pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-primary-light text-primary"
                  : "text-text-muted hover:bg-background hover:text-text"
              }`}
            >
              <span>{item.icon}</span>
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
