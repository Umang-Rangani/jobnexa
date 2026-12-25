"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import RecruiterHeader from "@/components/layout/RecruiterHeader";
import axiosInstance from "@/lib/axios";
import { toast } from "sonner";
import {
  Search,
  Eye,
  Video,
  MapPin,
  CalendarDays,
  Clock,
  Plus,
} from "lucide-react";
import LoadingSpinner from "@/components/common/LoadingSpinner";

export default function RecruiterInterviewsPage() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Fetch Interviews
  const fetchInterviews = async () => {
    try {
      setLoading(true);

      const response = await axiosInstance.get("/recruiter/interviews");

      setInterviews(response.data.interviews || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to load interviews.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInterviews();
  }, []);

  // Status Style
  const getStatusClass = (status) => {
    const styles = {
      scheduled: "bg-blue-50 text-blue-700",
      completed: "bg-green-50 text-green-700",
      cancelled: "bg-red-50 text-red-700",
      rescheduled: "bg-amber-50 text-amber-700",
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

  // Format Time
  const formatTime = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  // Statistics
  const counts = {
    total: interviews.length,
    scheduled: interviews.filter((item) => item.status === "scheduled").length,
    completed: interviews.filter((item) => item.status === "completed").length,
    cancelled: interviews.filter((item) => item.status === "cancelled").length,
  };

  // Search and Filter
  const filteredInterviews = interviews.filter((item) => {
    const candidateName = item.candidate?.name || "";
    const jobTitle = item.job?.title || "";
    const interviewTitle = item.title || "";

    const matchesSearch =
      candidateName.toLowerCase().includes(search.toLowerCase()) ||
      jobTitle.toLowerCase().includes(search.toLowerCase()) ||
      interviewTitle.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || item.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <>
      <RecruiterHeader />

      <main className="min-h-screen bg-background">
        <section className="space-y-5 px-3 py-5 sm:px-6 lg:px-8">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex justify-center items-center gap-5">
                {[
                  { title: "Total", value: counts.total },
                  { title: "Scheduled", value: counts.scheduled },
                  { title: "Completed", value: counts.completed },
                  { title: "Cancelled", value: counts.cancelled },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="flex items-center justify-between gap-2 rounded-lg border border-border bg-surface px-3 py-2"
                  >
                    <p className="text-[11px] font-medium text-text-muted">
                      {item.title}
                    </p>

                    <h2 className="text-base font-bold text-text">
                      {loading ? "—" : item.value}
                    </h2>
                  </div>
                ))}
              </div>

              <Link
                href="/recruiter/interviews/schedule"
                className="flex shrink-0 items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-[11px] font-semibold text-white transition hover:bg-primary-hover"
              >
                <Plus size={14} />
                Schedule Interview
              </Link>
            </div>
          </div>

          {/* Interviews Table */}
          <div className="overflow-hidden rounded-xl border border-border bg-surface">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
              <h2 className="text-sm font-bold text-text">All Interviews</h2>

              <div className="flex flex-wrap items-center gap-2">
                {/* Search */}
                <div className="relative">
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
                  />

                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search candidate or job..."
                    className="w-full rounded-lg border border-border bg-background py-2 pl-9 pr-3 text-xs text-text outline-none focus:border-primary sm:w-64"
                  />
                </div>

                {/* Status Filter */}
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-lg border border-border bg-background px-3 py-2 text-xs text-text outline-none focus:border-primary"
                >
                  <option value="all">All Status</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="rescheduled">Rescheduled</option>
                </select>

                {/* Refresh */}
                <button
                  onClick={fetchInterviews}
                  disabled={loading}
                  className="rounded-lg border border-border px-3 py-2 text-xs font-semibold text-text hover:bg-background disabled:opacity-50"
                >
                  {loading ? "Loading..." : "↻ Refresh"}
                </button>
              </div>
            </div>

            {/* Table Content */}
            {loading ? (
              <LoadingSpinner message="Loading Interviews..." />
            ) : filteredInterviews.length === 0 ? (
              <div className="px-4 py-12 text-center">
                <CalendarDays size={30} className="mx-auto text-text-muted" />

                <h3 className="mt-3 text-sm font-bold text-text">
                  No Interviews Found
                </h3>

                <p className="mt-2 text-xs text-text-muted">
                  Scheduled interviews for your candidates will appear here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-center">
                  <thead className="bg-background">
                    <tr className="text-[11px] font-semibold uppercase text-text-muted">
                      <th className="px-4 py-3">Candidate</th>
                      <th className="px-4 py-3">Interview</th>
                      <th className="px-4 py-3">Date & Time</th>
                      <th className="px-4 py-3">Mode</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-border">
                    {filteredInterviews.map((item) => (
                      <tr key={item._id} className="text-xs">
                        {/* Candidate */}
                        <td className="px-4 py-4">
                          <p className="font-semibold text-text">
                            {item.candidate?.name || "Candidate"}
                          </p>

                          <p className="mt-1 text-text-muted">
                            {item.candidate?.email || "N/A"}
                          </p>
                        </td>

                        {/* Interview */}
                        <td className="px-4 py-4">
                          <p className="font-semibold text-text">
                            {item.title}
                          </p>

                          <p className="mt-1 text-text-muted">
                            {item.job?.title || "Job Unavailable"}
                          </p>
                        </td>

                        {/* Date & Time */}
                        <td className="px-4 py-4">
                          <p className="flex items-center justify-center gap-1 font-semibold text-text">
                            <CalendarDays size={13} />
                            {formatDate(item.interviewDate)}
                          </p>

                          <p className="mt-1 flex items-center justify-center gap-1 text-text-muted">
                            <Clock size={12} />
                            {formatTime(item.interviewDate)}
                          </p>
                        </td>

                        {/* Mode */}
                        <td className="px-4 py-4">
                          <div className="flex items-center justify-center gap-1 text-text-muted">
                            {item.interviewMode === "Online" ? (
                              <Video size={14} />
                            ) : (
                              <MapPin size={14} />
                            )}

                            {item.interviewMode}
                          </div>
                        </td>

                        {/* Status */}
                        <td className="px-4 py-4">
                          <span
                            className={`rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ${getStatusClass(item.status)}`}
                          >
                            {item.status}
                          </span>
                        </td>

                        {/* Action */}
                        <td className="px-4 py-4">
                          <div className="flex items-center justify-center">
                            <Link
                              href={`/recruiter/interviews/${item._id}`}
                              title="View Interview"
                              aria-label="View Interview"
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
