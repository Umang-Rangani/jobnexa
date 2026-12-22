"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import RecruiterHeader from "@/components/layout/RecruiterHeader";
import axiosInstance from "@/lib/axios";
import { toast } from "sonner";
import Breadcrumb from "@/components/common/Breadcrumb";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import { Eye, Search, Users, Clock, CheckCircle, XCircle } from "lucide-react";

export default function RecruiterApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Fetch Applications
  const fetchApplications = async () => {
    try {
      setLoading(true);

      const response = await axiosInstance.get("/recruiter/applications");

      setApplications(response.data.applications || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to load applications.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  // Status Style
  const getStatusClass = (status) => {
    const styles = {
      pending: "bg-amber-50 text-amber-700",
      reviewed: "bg-blue-50 text-blue-700",
      shortlisted: "bg-green-50 text-green-700",
      rejected: "bg-red-50 text-red-700",
    };

    return styles[status] || "bg-slate-100 text-slate-700";
  };

  // Format Date
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Statistics
  const counts = {
    total: applications.length,
    pending: applications.filter((app) => app.status === "pending").length,
    shortlisted: applications.filter((app) => app.status === "shortlisted")
      .length,
    rejected: applications.filter((app) => app.status === "rejected").length,
  };

  // Search and Filter
  const filteredApplications = applications.filter((app) => {
    const candidateName = app.candidate?.name || "";
    const jobTitle = app.job?.title || "";

    const matchesSearch =
      candidateName.toLowerCase().includes(search.toLowerCase()) ||
      jobTitle.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === "all" || app.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <>
      <RecruiterHeader />

      <main className="min-h-screen bg-background">
        <section className="space-y-5 px-3 py-5 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <Breadcrumb
            items={[
              { label: "Recruiter", href: "/recruiter/dashboard" },
              { label: "Applications" },
            ]}
          />

          {/* Statistics */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              {
                title: "Total Applications",
                value: counts.total,
                icon: Users,
              },
              {
                title: "Pending",
                value: counts.pending,
                icon: Clock,
              },
              {
                title: "Shortlisted",
                value: counts.shortlisted,
                icon: CheckCircle,
              },
              {
                title: "Rejected",
                value: counts.rejected,
                icon: XCircle,
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-border bg-surface p-4"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-text-muted">{item.title}</p>

                    <Icon size={18} className="text-primary" />
                  </div>

                  <h2 className="mt-2 text-2xl font-bold text-text">
                    {loading ? "—" : item.value}
                  </h2>
                </div>
              );
            })}
          </div>

          {/* Applications Table */}
          <div className="overflow-hidden rounded-xl border border-border bg-surface">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
              <h2 className="text-sm font-bold text-text">All Applications</h2>

              <button
                onClick={fetchApplications}
                disabled={loading}
                className="rounded-lg border border-border px-3 py-2 text-xs font-semibold text-text hover:bg-background disabled:opacity-50"
              >
                {loading ? "Loading..." : "↻ Refresh"}
              </button>
            </div>

            {/* Search and Filter */}
            <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search candidate or job..."
                  className="w-full rounded-lg border border-border bg-background py-2.5 pl-9 pr-3 text-xs text-text outline-none focus:border-primary"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-border bg-background px-3 py-2.5 text-xs text-text outline-none focus:border-primary"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="reviewed">Reviewed</option>
                <option value="shortlisted">Shortlisted</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            {/* Table Content */}
            {loading ? (
              <LoadingSpinner message="Loading Applications..." />
            ) : filteredApplications.length === 0 ? (
              <div className="px-4 py-12 text-center">
                <h3 className="text-sm font-bold text-text">
                  No Applications Found
                </h3>

                <p className="mt-2 text-xs text-text-muted">
                  Applications for your job postings will appear here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-center">
                  <thead className="bg-background">
                    <tr className="text-[11px] font-semibold uppercase text-text-muted">
                      <th className="px-4 py-3">Candidate</th>
                      <th className="px-4 py-3">Job Title</th>
                      <th className="px-4 py-3">Applied Date</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-border">
                    {filteredApplications.map((app) => (
                      <tr key={app._id} className="text-xs">
                        <td className="px-4 py-4">
                          <p className="font-semibold text-text">
                            {app.candidate?.name || "Candidate"}
                          </p>

                          <p className="mt-1 text-text-muted">
                            {app.candidate?.email || "N/A"}
                          </p>
                        </td>

                        <td className="px-4 py-4">
                          <p className="font-semibold text-text">
                            {app.job?.title || "Job Unavailable"}
                          </p>

                          <p className="mt-1 text-text-muted">
                            {app.job?.location || "N/A"}
                          </p>
                        </td>

                        <td className="px-4 py-4 text-text-muted">
                          {formatDate(app.createdAt)}
                        </td>

                        <td className="px-4 py-4">
                          <span
                            className={`rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ${getStatusClass(app.status)}`}
                          >
                            {app.status}
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex justify-center">
                            <Link
                              href={`/recruiter/applications/${app._id}`}
                              title="View Application"
                              aria-label="View Application"
                              className="rounded-lg border border-border p-2 text-primary transition hover:bg-primary-light"
                            >
                              <Eye size={16} />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </main>
    </>
  );
}
