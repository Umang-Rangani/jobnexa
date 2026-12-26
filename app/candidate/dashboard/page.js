"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axiosInstance from "@/lib/axios";
import CandidateHeader from "@/components/layout/CandidateHeader";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import { toast } from "sonner";

import {
  FileText,
  CheckCircle,
  Clock,
  XCircle,
  Search,
  UserRoundPen,
  Bookmark,
  ArrowRight,
  UserRound,
  Clock1,
  Eye,
} from "lucide-react";

export default function CandidateDashboard() {
  const router = useRouter();

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch Candidate Dashboard Data
  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axiosInstance.get("/candidate/dashboard");

      setDashboardData(response.data);
    } catch (error) {
      console.error("Candidate Dashboard Error:", error);

      if (error.response?.status === 401) {
        router.replace("/login");
        return;
      }

      if (error.response?.status === 403) {
        router.replace("/");
        return;
      }

      const message =
        error.response?.data?.message || "Failed to load dashboard data.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const user = dashboardData?.user;
  const dashboardStats = dashboardData?.stats || {};
  const recentApplications = dashboardData?.recentApplications || [];

  // Statistics
  const stats = [
    {
      title: "Total Applications",
      value: dashboardStats.totalApplications ?? 0,
      icon: FileText,
      description: "All submitted applications",
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Pending",
      value: dashboardStats.pending ?? 0,
      icon: Clock1,
      description: "Awaiting review",
      color: "bg-yellow-100 text-yellow-600",
    },
    {
      title: "Reviewed",
      value: dashboardStats.reviewed ?? 0,
      icon: Eye,
      description: "Applications reviewed",
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "Shortlisted",
      value: dashboardStats.shortlisted ?? 0,
      icon: CheckCircle,
      description: "Applications shortlisted",
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Rejected",
      value: dashboardStats.rejected ?? 0,
      icon: XCircle,
      description: "Unsuccessful applications",
      color: "bg-red-100 text-red-600",
    },
  ];

  // Quick Actions
  const quickActions = [
    {
      title: "Find Jobs",
      description: "Explore new career opportunities",
      icon: Search,
      href: "/jobs",
    },
    {
      title: "My Profile",
      description: "Manage your professional information",
      icon: UserRoundPen,
      href: "/candidate/profile",
    },
    {
      title: "My Applications",
      description: "Track your submitted applications",
      icon: FileText,
      href: "/candidate/applications",
    },
    {
      title: "Saved Jobs",
      description: "View your bookmarked jobs",
      icon: Bookmark,
      href: "/candidate/saved-jobs",
    },
  ];

  return (
    <>
      <CandidateHeader userName={user?.name || "Candidate"} />

      <main className="min-h-screen bg-background">
        <section className="w-full px-3 py-5 sm:px-6 lg:px-8">
          {/* Loading */}
          {loading && (
            <LoadingSpinner message="Loading Candidate Dashboard..." />
          )}

          {/* Error State */}
          {!loading && error && !dashboardData && (
            <div className="rounded-lg border border-border bg-surface px-4 py-12 text-center">
              <div className="text-3xl">⚠️</div>

              <h2 className="mt-3 text-sm font-bold text-text">
                Unable to Load Dashboard
              </h2>

              <p className="mt-2 text-xs text-text-muted">{error}</p>

              <button
                onClick={fetchDashboardData}
                className="mt-4 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-primary-hover"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Dashboard Content */}
          {!loading && dashboardData && (
            <>
              {/* Statistics */}
              <div className="mb-6">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-base font-bold text-text">
                    Dashboard Overview
                  </h2>

                  <span className="text-[11px] text-text-muted">
                    Your application summary
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
                  {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                      <div
                        key={stat.title}
                        className="flex items-center justify-between gap-2 rounded-lg border border-border bg-surface px-3 py-4 shadow-sm transition hover:shadow-md"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-medium text-text-muted">
                            {stat.title}
                          </p>

                          <h3 className="mt-1 text-2xl font-bold text-text">
                            {stat.value}
                          </h3>

                          <p className="mt-1 text-[10px] text-text-muted">
                            {stat.description}
                          </p>
                        </div>

                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${stat.color}`}
                        >
                          <Icon size={20} />
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Main Sections */}
              <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
                {/* Recent Applications */}
                <div className="overflow-hidden rounded-lg border border-border bg-surface xl:col-span-2">
                  <div className="flex items-center justify-between border-b border-border px-4 py-4">
                    <div>
                      <h2 className="text-sm font-bold text-text">
                        Recent Applications
                      </h2>

                      <p className="mt-1 text-[11px] text-text-muted">
                        Track your recently submitted applications
                      </p>
                    </div>

                    <Link
                      href="/candidate/applications"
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
                            Job Details
                          </th>

                          <th className="px-4 py-3 text-[11px] font-semibold text-text-muted">
                            Applied Date
                          </th>

                          <th className="px-4 py-3 text-[11px] font-semibold text-text-muted">
                            Status
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {recentApplications.length > 0 ? (
                          recentApplications.map((application) => (
                            <tr
                              key={application._id}
                              className="border-t border-border transition hover:bg-background"
                            >
                              <td className="px-4 py-3">
                                <p className="text-xs font-semibold text-text">
                                  {application.job?.title || "Job Unavailable"}
                                </p>

                                <p className="mt-1 text-[10px] text-text-muted">
                                  {application.job?.company?.companyName ||
                                    "Company Unavailable"}
                                </p>

                                <p className="mt-1 text-[10px] text-text-muted">
                                  {application.job?.location || ""}
                                </p>
                              </td>

                              <td className="px-4 py-3 text-xs text-text-muted">
                                {new Date(
                                  application.createdAt,
                                ).toLocaleDateString("en-IN", {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                })}
                              </td>

                              <td className="px-4 py-3">
                                <span
                                  className={`inline-block rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ${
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
                          ))
                        ) : (
                          <tr>
                            <td colSpan={3} className="px-4 py-12 text-center">
                              <div className="text-3xl">📄</div>

                              <p className="mt-3 text-sm font-semibold text-text">
                                No Applications Yet
                              </p>

                              <p className="mt-1 text-xs text-text-muted">
                                Start your career journey by applying for jobs.
                              </p>

                              <Link
                                href="/jobs"
                                className="mt-4 inline-block rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover"
                              >
                                Explore Jobs
                              </Link>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="rounded-lg border border-border bg-surface">
                  <div className="border-b border-border px-4 py-4">
                    <h2 className="text-sm font-bold text-text">
                      Quick Actions
                    </h2>

                    <p className="mt-1 text-[11px] text-text-muted">
                      Frequently used options
                    </p>
                  </div>

                  <div className="space-y-2 p-3">
                    {quickActions.map((action) => {
                      const Icon = action.icon;

                      return (
                        <Link
                          key={action.title}
                          href={action.href}
                          className="flex items-center gap-3 rounded-lg border border-border p-3 transition hover:border-primary hover:bg-primary-light"
                        >
                          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-light text-primary">
                            <Icon size={19} />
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
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Getting Started */}
              <div className="mt-5 rounded-lg border border-border bg-surface p-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
                    <UserRound size={21} />
                  </div>

                  <div>
                    <h2 className="text-sm font-bold text-text">
                      Complete Your Candidate Profile
                    </h2>

                    <p className="mt-2 text-xs leading-6 text-text-muted">
                      Add your professional details and resume to help
                      recruiters understand your experience and discover your
                      profile.
                    </p>

                    <Link
                      href="/candidate/profile"
                      className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-primary hover:underline"
                    >
                      Update Profile
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </div>
            </>
          )}
        </section>
      </main>
    </>
  );
}
