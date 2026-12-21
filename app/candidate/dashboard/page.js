import Link from "next/link";
import { redirect } from "next/navigation";

import { requireRole } from "@/lib/auth";

export default async function CandidateDashboard() {
  // Check Authentication and Role
  const result = await requireRole(["candidate"]);

  // User is not logged in
  if (!result.authorized && result.status === 401) {
    redirect("/login");
  }

  // User does not have permission
  if (!result.authorized && result.status === 403) {
    redirect("/");
  }

  const user = result.user;

  return (
    <main className="min-h-screen bg-background px-4 py-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-text">
            Welcome, {user.name}!
          </h1>

          <p className="mt-1 text-sm text-text-muted">
            Welcome to your JobNexa candidate dashboard.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl border border-border bg-surface p-5">
            <h2 className="text-sm font-semibold text-text">Find Jobs</h2>

            <p className="mt-2 text-xs text-text-muted">
              Explore new career opportunities.
            </p>

            <Link
              href="/jobs"
              className="mt-4 inline-block text-xs font-semibold text-primary hover:underline"
            >
              Browse Jobs →
            </Link>
          </div>

          <div className="rounded-xl border border-border bg-surface p-5">
            <h2 className="text-sm font-semibold text-text">My Applications</h2>

            <p className="mt-2 text-xs text-text-muted">
              Track your submitted job applications.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-surface p-5">
            <h2 className="text-sm font-semibold text-text">My Profile</h2>

            <p className="mt-2 text-xs text-text-muted">
              Manage your professional profile.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
