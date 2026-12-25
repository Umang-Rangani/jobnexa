"use client";

import { useEffect, useState } from "react";
import {
  RefreshCw,
  BriefcaseBusiness,
  Users,
  FileText,
  TrendingUp,
  ChartColumn,
  Clock3,
  Eye,
  CheckCircle2,
  XCircle,
  MapPin,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import RecruiterHeader from "@/components/layout/RecruiterHeader";
import Breadcrumb from "@/components/common/Breadcrumb";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import axiosInstance from "@/lib/axios";
import { toast } from "sonner";

export default function RecruiterAnalyticsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch Analytics Data
  const fetchAnalytics = async () => {
    try {
      setLoading(true);

      const response = await axiosInstance.get("/recruiter/analytics");

      if (response.data.success) {
        setAnalytics(response.data);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to load analytics data.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  // Statistics Cards Data
  const statistics = [
    {
      title: "Total Jobs",
      value: analytics?.stats?.totalJobs ?? 0,
      icon: BriefcaseBusiness,
    },
    {
      title: "Active Jobs",
      value: analytics?.stats?.activeJobs ?? 0,
      icon: TrendingUp,
    },
    {
      title: "Total Applications",
      value: analytics?.stats?.totalApplications ?? 0,
      icon: FileText,
    },
    {
      title: "Total Candidates",
      value: analytics?.stats?.totalCandidates ?? 0,
      icon: Users,
    },
  ];

  // Application Status Data
  const statusItems = [
    {
      title: "Pending",
      value: analytics?.statusCounts?.pending ?? 0,
      icon: Clock3,
      color: "bg-amber-500",
      textColor: "text-amber-600",
    },
    {
      title: "Reviewed",
      value: analytics?.statusCounts?.reviewed ?? 0,
      icon: Eye,
      color: "bg-sky-500",
      textColor: "text-sky-600",
    },
    {
      title: "Shortlisted",
      value: analytics?.statusCounts?.shortlisted ?? 0,
      icon: CheckCircle2,
      color: "bg-emerald-500",
      textColor: "text-emerald-600",
    },
    {
      title: "Rejected",
      value: analytics?.statusCounts?.rejected ?? 0,
      icon: XCircle,
      color: "bg-rose-500",
      textColor: "text-rose-600",
    },
  ];

  const totalApplications = analytics?.stats?.totalApplications ?? 0;

  return (
    <>
      <RecruiterHeader />

      <main className="min-h-screen bg-background">
        <section className="w-full px-3 py-5 sm:px-6 lg:px-8">
          {/* Page Heading */}
          <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
            <h1 className="shrink-0 text-lg font-bold text-text">
              Hiring Analytics
            </h1>

            <div className="flex flex-wrap items-center gap-2">
              {/* Statistics Cards */}
              <div className="grid grid-cols-4 gap-2">
                {statistics.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.title}
                      className="flex items-center justify-center gap-2 rounded-xl border border-border bg-surface px-3 py-2"
                    >
                      <Icon size={16} className="shrink-0 text-primary" />

                      <p className="whitespace-nowrap text-xs font-medium text-text-muted">
                        {item.title}
                      </p>

                      <h3 className="text-lg font-bold text-text">
                        {item.value}
                      </h3>
                    </div>
                  );
                })}
              </div>

              {/* Refresh Button */}
              <button
                type="button"
                onClick={fetchAnalytics}
                disabled={loading}
                className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCw
                  size={14}
                  className={loading ? "animate-spin" : ""}
                />
                {loading ? "Loading..." : "Refresh"}
              </button>
            </div>
          </div>

          {/* Breadcrumb */}
          <Breadcrumb
            items={[
              { label: "Recruiter", href: "/recruiter/dashboard" },
              { label: "Analytics" },
            ]}
          />

          {/* Loading */}
          {loading ? (
            <div className="mt-4 overflow-hidden rounded-xl border border-border bg-surface">
              <LoadingSpinner message="Loading Hiring Analytics..." />
            </div>
          ) : !analytics ? (
            /* Error State */
            <div className="mt-4 rounded-xl border border-border bg-surface p-8 text-center">
              <ChartColumn size={36} className="mx-auto mb-3 text-text-muted" />

              <h2 className="text-sm font-bold text-text">
                Analytics Not Available
              </h2>

              <p className="mt-2 text-xs text-text-muted">
                Unable to load your hiring analytics.
              </p>

              <button
                type="button"
                onClick={fetchAnalytics}
                className="mt-5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover"
              >
                Try Again
              </button>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {/* Application Status Breakdown */}
              <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
                <div className="mb-5">
                  <h2 className="text-sm font-bold text-text">
                    Application Status Breakdown
                  </h2>

                  <p className="mt-1 text-xs text-text-muted">
                    Overview of applications based on their current status.
                  </p>
                </div>

                <div className="space-y-5">
                  {statusItems.map((item) => {
                    const Icon = item.icon;

                    const percentage =
                      totalApplications > 0
                        ? Math.round((item.value / totalApplications) * 100)
                        : 0;

                    return (
                      <div key={item.title}>
                        <div className="mb-2 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <Icon size={16} className={item.textColor} />

                            <span className="text-xs font-medium text-text">
                              {item.title}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-text">
                              {item.value}
                            </span>

                            <span className="text-xs text-text-muted">
                              ({percentage}%)
                            </span>
                          </div>
                        </div>

                        <div className="h-2 w-full overflow-hidden rounded-full bg-background">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                            style={{
                              width: `${percentage}%`,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Total Applications */}
                <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                  <span className="text-xs font-medium text-text-muted">
                    Total Applications
                  </span>

                  <span className="text-sm font-bold text-text">
                    {totalApplications}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Monthly Applications Chart */}
          <div className="mt-4 rounded-xl border border-border bg-surface p-4 sm:p-5">
            <div className="mb-5">
              <h2 className="text-sm font-bold text-text">
                Monthly Applications
              </h2>

              <p className="mt-1 text-xs text-text-muted">
                Application activity over the last 6 months.
              </p>
            </div>

            {analytics?.monthlyApplications?.length > 0 ? (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={analytics.monthlyApplications}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="var(--border)"
                    />

                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 11, fill: "var(--text-muted)" }}
                      axisLine={false}
                      tickLine={false}
                    />

                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: "var(--text-muted)" }}
                      axisLine={false}
                      tickLine={false}
                    />

                    <Tooltip
                      cursor={{ fill: "var(--primary-light)" }}
                      contentStyle={{
                        backgroundColor: "var(--surface)",
                        border: "1px solid var(--border)",
                        borderRadius: "8px",
                        fontSize: "12px",
                        color: "var(--text)",
                      }}
                      formatter={(value) => [value, "Applications"]}
                    />

                    <Bar
                      dataKey="count"
                      name="Applications"
                      fill="var(--primary)"
                      radius={[5, 5, 0, 0]}
                      maxBarSize={45}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex h-64 items-center justify-center">
                <p className="text-xs text-text-muted">
                  No monthly application data available.
                </p>
              </div>
            )}
          </div>

          {/* Top 5 Jobs by Applications */}
          <div className="mt-4 rounded-xl border border-border bg-surface p-4 sm:p-5">
            <div className="mb-5">
              <h2 className="text-sm font-bold text-text">
                Top 5 Jobs by Applications
              </h2>

              <p className="mt-1 text-xs text-text-muted">
                Jobs receiving the highest number of applications.
              </p>
            </div>

            {analytics?.topJobs?.length > 0 ? (
              <div className="space-y-3">
                {analytics.topJobs.slice(0, 5).map((job, index) => (
                  <div
                    key={job._id}
                    className="flex flex-col gap-3 rounded-lg border border-border p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-sm font-bold text-primary">
                        #{index + 1}
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold text-text">
                          {job.title}
                        </h3>

                        <div className="mt-1 flex items-center gap-1 text-xs text-text-muted">
                          <MapPin size={13} />
                          <span className="truncate">
                            {job.location || "Location not specified"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end">
                      <span className="text-lg font-bold text-primary">
                        {job.applicationCount ?? 0}
                      </span>

                      <span className="text-xs text-text-muted">
                        Applications
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <BriefcaseBusiness size={32} className="mb-3 text-text-muted" />

                <p className="text-sm font-medium text-text">
                  No Job Data Available
                </p>

                <p className="mt-1 text-xs text-text-muted">
                  Your top performing jobs will appear here.
                </p>
              </div>
            )}
          </div>
        </section>
      </main>
    </>
  );
}
