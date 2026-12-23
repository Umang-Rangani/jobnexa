"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import axiosInstance from "@/lib/axios";
import RecruiterHeader from "@/components/layout/RecruiterHeader";

import LoadingSpinner from "@/components/common/LoadingSpinner";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function RecruiterDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [userName, setUserName] = useState("Recruiter");
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Fetch Dashboard Data
  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);

        const response = await axiosInstance.get("/recruiter/dashboard");

        if (response.data.success) {
          setDashboard(response.data);
          setUserName(response.data.userName || "Recruiter");
        }
      } catch (error) {
        console.error("Dashboard Error:", error);

        if (error.response?.status === 401) {
          router.push("/login");
          return;
        }

        if (error.response?.status === 403) {
          router.push("/");
          return;
        }

        toast.error(
          error.response?.data?.message || "Failed to load dashboard data.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const stats = [
    {
      title: "Total Jobs",
      value: dashboard?.stats?.totalJobs ?? 0,
      icon: "💼",
      description: "All posted jobs",
    },
    {
      title: "Active Jobs",
      value: dashboard?.stats?.activeJobs ?? 0,
      icon: "📢",
      description: "Currently hiring",
    },
    {
      title: "Applications",
      value: dashboard?.stats?.totalApplications ?? 0,
      icon: "📄",
      description: "Total applications",
    },
    {
      title: "Candidates",
      value: dashboard?.stats?.totalCandidates ?? 0,
      icon: "👥",
      description: "Unique candidates",
    },
  ];

  const quickActions = [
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
  ];

  const recentJobs = dashboard?.recentJobs || [];

  return (
    <>
      <RecruiterHeader userName={userName} />

      <main className="min-h-screen bg-background">
        <section className="w-full px-3 py-5 sm:px-6 lg:px-8">
          {/* Loading */}
          {loading && (
            <LoadingSpinner message="Loading Recruiter Dashboard..." />
          )}

          {/* Dashboard Content */}
          {!loading && dashboard && (
            <>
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
                        {recentJobs.length > 0 ? (
                          recentJobs.map((job) => (
                            <tr
                              key={job._id}
                              className="border-t border-border transition hover:bg-background"
                            >
                              <td className="px-4 py-3">
                                <Link
                                  href={`/recruiter/jobs/${job._id}`}
                                  className="text-xs font-semibold text-text hover:text-primary"
                                >
                                  {job.title}
                                </Link>

                                <p className="mt-1 text-[10px] text-text-muted">
                                  {job.location}
                                </p>
                              </td>

                              <td className="px-4 py-3 text-xs font-medium text-text">
                                {job.applicationCount}
                              </td>

                              <td className="px-4 py-3">
                                <span
                                  className={`inline-block rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                                    job.status === "approved"
                                      ? "bg-green-100 text-green-700"
                                      : job.status === "pending"
                                        ? "bg-yellow-100 text-yellow-700"
                                        : job.status === "rejected"
                                          ? "bg-red-100 text-red-700"
                                          : "bg-gray-100 text-gray-700"
                                  }`}
                                >
                                  {job.status}
                                </span>
                              </td>
                            </tr>
                          ))
                        ) : (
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
                    {quickActions.map((action) => (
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
                  Complete your company profile, publish job openings and
                  connect with talented candidates. Manage your entire hiring
                  process directly from your dashboard.
                </p>
              </div>
            </>
          )}
        </section>
      </main>
    </>
  );
}
