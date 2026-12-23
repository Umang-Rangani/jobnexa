import Link from "next/link";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import connectDB from "@/lib/db";
import Application from "@/models/Application";
import CandidateHeader from "@/components/layout/CandidateHeader";

import {
  BriefcaseBusiness,
  FileText,
  Bookmark,
  UserRound,
  ArrowRight,
  Search,
  UserRoundPen,
  Clock,
  CheckCircle,
  XCircle,
} from "lucide-react";

export default async function CandidateDashboard() {
  // Authentication and Role Protection
  const result = await requireRole(["candidate"]);

  if (!result.authorized && result.status === 401) {
    redirect("/login");
  }

  if (!result.authorized && result.status === 403) {
    redirect("/");
  }

  const user = result.user;

  // Connect Database
  await connectDB();

  // Application Statistics
  const totalApplications = await Application.countDocuments({
    candidate: user.id,
  });

  const shortlisted = await Application.countDocuments({
    candidate: user.id,
    status: "shortlisted",
  });

  const pending = await Application.countDocuments({
    candidate: user.id,
    status: "pending",
  });

  const rejected = await Application.countDocuments({
    candidate: user.id,
    status: "rejected",
  });

  // Recent 5 Applications
  const recentApplications = await Application.find({
    candidate: user.id,
  })
    .populate({
      path: "job",
      select: "title location employmentType company",
      populate: {
        path: "company",
        select: "companyName logo",
      },
    })
    .sort({ createdAt: -1 })
    .limit(5)
    .lean();

  // Statistics
  const stats = [
    {
      title: "Total Applications",
      value: totalApplications,
      icon: FileText,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Shortlisted",
      value: shortlisted,
      icon: CheckCircle,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Pending",
      value: pending,
      icon: Clock,
      color: "bg-yellow-100 text-yellow-600",
    },
    {
      title: "Rejected",
      value: rejected,
      icon: XCircle,
      color: "bg-red-100 text-red-600",
    },
  ];

  const quickActions = [
    {
      title: "Find Jobs",
      description: "Explore new career opportunities.",
      href: "/jobs",
      icon: Search,
    },
    {
      title: "My Profile",
      description: "Manage your professional information.",
      href: "/candidate/profile",
      icon: UserRoundPen,
    },
    {
      title: "My Applications",
      description: "Track your submitted applications.",
      href: "/candidate/applications",
      icon: FileText,
    },
    {
      title: "Saved Jobs",
      description: "View your bookmarked jobs.",
      href: "/candidate/saved-jobs",
      icon: Bookmark,
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <CandidateHeader userName={user.name} />

      <main className="mx-auto space-y-6 px-4 py-6 sm:px-6">
        {/* Welcome Section */}
        <section className="overflow-hidden rounded-xl bg-primary p-6 text-white sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-5">
            <div>
              <p className="text-sm font-medium text-white/80">
                Candidate Dashboard
              </p>

              <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
                Welcome back, {user.name}!
              </h1>

              <p className="mt-2 max-w-xl text-sm text-white/80">
                Find your next opportunity and keep track of your career journey
                with JobNexa.
              </p>

              <Link
                href="/jobs"
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-primary transition hover:bg-white/90"
              >
                Explore Jobs
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className="hidden rounded-2xl bg-white/15 p-5 sm:block">
              <BriefcaseBusiness size={65} strokeWidth={1.3} />
            </div>
          </div>
        </section>

        {/* Statistics */}
        <section>
          <div className="mb-4">
            <h2 className="text-lg font-bold text-text">
              Application Overview
            </h2>
            <p className="mt-1 text-sm text-text-muted">
              Keep track of your job application progress.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-border bg-surface p-5 transition hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-text-muted">{item.title}</p>

                      <h3 className="mt-2 text-2xl font-bold text-text">
                        {item.value}
                      </h3>
                    </div>

                    <div className={`rounded-xl p-3 ${item.color}`}>
                      <Icon size={23} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Quick Actions */}
        <section>
          <div className="mb-4">
            <h2 className="text-lg font-bold text-text">Quick Actions</h2>
            <p className="mt-1 text-sm text-text-muted">
              Quickly access your candidate account.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {quickActions.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className="group rounded-xl border border-border bg-surface p-5 transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-md"
                >
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-primary-light text-primary">
                    <Icon size={22} />
                  </div>

                  <h3 className="font-semibold text-text">{item.title}</h3>

                  <p className="mt-2 text-xs leading-5 text-text-muted">
                    {item.description}
                  </p>

                  <span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-primary">
                    Open
                    <ArrowRight
                      size={14}
                      className="transition group-hover:translate-x-1"
                    />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Recent Applications */}
        <section className="overflow-hidden rounded-xl border border-border bg-surface">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
            <div>
              <h2 className="font-bold text-text">Recent Applications</h2>
              <p className="mt-1 text-xs text-text-muted">
                Your recently submitted job applications.
              </p>
            </div>

            <Link
              href="/candidate/applications"
              className="text-sm font-semibold text-primary hover:underline"
            >
              View All
            </Link>
          </div>

          {recentApplications.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-primary-light text-primary">
                <FileText size={27} />
              </div>

              <h3 className="font-semibold text-text">No Applications Yet</h3>

              <p className="mx-auto mt-2 max-w-sm text-sm text-text-muted">
                You haven't applied for any jobs yet. Explore available jobs and
                start your career journey.
              </p>

              <Link
                href="/jobs"
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
              >
                Browse Jobs
                <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-background text-xs text-text-muted">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Job Details</th>
                    <th className="px-5 py-3 font-semibold">Job Type</th>
                    <th className="px-5 py-3 font-semibold">Applied Date</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-border">
                  {recentApplications.map((application) => (
                    <tr key={application._id.toString()}>
                      <td className="px-5 py-4">
                        <p className="font-semibold text-text">
                          {application.job?.title || "Job Unavailable"}
                        </p>
                        <p className="mt-1 text-xs text-text-muted">
                          {application.job?.company?.companyName ||
                            "Company Unavailable"}
                        </p>
                        <p className="mt-1 text-xs text-text-muted">
                          {application.job?.location || ""}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-text-muted">
                        {application.job?.employmentType || "-"}
                      </td>

                      <td className="px-5 py-4 text-text-muted">
                        {new Date(application.createdAt).toLocaleDateString(
                          "en-IN",
                          {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          },
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                            application.status === "shortlisted"
                              ? "bg-green-100 text-green-700"
                              : application.status === "rejected"
                                ? "bg-red-100 text-red-700"
                                : application.status === "reviewed"
                                  ? "bg-blue-100 text-blue-700"
                                  : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {application.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Getting Started */}
        <section className="rounded-xl border border-border bg-surface p-5">
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-primary-light p-3 text-primary">
              <UserRound size={23} />
            </div>

            <div className="flex-1">
              <h2 className="font-semibold text-text">
                Complete Your Candidate Profile
              </h2>

              <p className="mt-1 text-sm text-text-muted">
                Add your professional details and resume to help recruiters
                understand your experience.
              </p>

              <Link
                href="/candidate/profile"
                className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
              >
                Update Profile
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
