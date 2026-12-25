"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import RecruiterHeader from "@/components/layout/RecruiterHeader";
import axiosInstance from "@/lib/axios";
import { toast } from "sonner";
import {
  Eye,
  Search,
  Users,
  BriefcaseBusiness,
  UserCheck,
  RefreshCw,
} from "lucide-react";
import LoadingSpinner from "@/components/common/LoadingSpinner";

export default function RecruiterCandidatesPage() {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [jobFilter, setJobFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // Fetch Candidates
  const fetchCandidates = async () => {
    try {
      setLoading(true);

      const response = await axiosInstance.get("/recruiter/candidates");

      setCandidates(response.data.candidates || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to load candidates.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCandidates();
  }, []);

  // Format Date
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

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

  // Statistics
  const totalApplications = candidates.reduce(
    (total, candidate) => total + candidate.applicationCount,
    0,
  );

  const shortlistedCandidates = candidates.filter((candidate) =>
    candidate.applications.some(
      (application) => application.status === "shortlisted",
    ),
  ).length;

  // Unique Jobs
  const jobs = Array.from(
    new Map(
      candidates
        .flatMap((candidate) => candidate.applications)
        .filter((application) => application.job)
        .map((application) => [application.job._id, application.job]),
    ).values(),
  );

  // Search and Filters
  const filteredCandidates = candidates.filter((candidate) => {
    const candidateName = candidate.name || "";
    const candidateEmail = candidate.email || "";

    const matchesSearch =
      candidateName.toLowerCase().includes(search.toLowerCase()) ||
      candidateEmail.toLowerCase().includes(search.toLowerCase());

    const matchesJob =
      jobFilter === "all" ||
      candidate.applications.some(
        (application) => application.job?._id === jobFilter,
      );

    const matchesStatus =
      statusFilter === "all" ||
      candidate.applications.some(
        (application) => application.status === statusFilter,
      );

    return matchesSearch && matchesJob && matchesStatus;
  });

  return (
    <>
      <RecruiterHeader />

      <main className="min-h-screen bg-background">
        <section className="space-y-5 px-3 py-5 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-xl border border-border bg-surface">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
              {/* left */}
              <div className="flex min-w-0 flex-1 items-center gap-3">
                {/* Search */}
                <div className="relative w-84 shrink-0">
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
                  />

                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search candidate or email..."
                    className="w-full rounded-lg border border-border bg-background py-2 pl-9 pr-3 text-xs text-text outline-none focus:border-primary"
                  />
                </div>

                {/* Job Filter */}
                <select
                  value={jobFilter}
                  onChange={(e) => setJobFilter(e.target.value)}
                  className="w-44 shrink-0 rounded-lg border border-border bg-background px-3 py-2 text-xs text-text outline-none focus:border-primary"
                >
                  <option value="all">All Jobs</option>
                  {jobs.map((job) => (
                    <option key={job._id} value={job._id}>
                      {job.title}
                    </option>
                  ))}
                </select>

                {/* Status Filter */}
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-32 shrink-0 rounded-lg border border-border bg-background px-3 py-2 text-xs text-text outline-none focus:border-primary"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="reviewed">Reviewed</option>
                  <option value="shortlisted">Shortlisted</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>

              {/* Statistics + Refresh */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  {[
                    {
                      title: "Candidates",
                      value: candidates.length,
                      icon: Users,
                    },
                    {
                      title: "Applications",
                      value: totalApplications,
                      icon: BriefcaseBusiness,
                    },
                    {
                      title: "Shortlisted",
                      value: shortlistedCandidates,
                      icon: UserCheck,
                    },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="flex items-center justify-center gap-2 rounded-lg border border-border bg-surface px-3 py-2"
                    >
                      <item.icon size={14} className="text-text-muted" />

                      <div className="flex  items-center gap-2">
                        <p className="text-[10px] text-text-muted">
                          {item.title}
                        </p>

                        <h2 className="text-base font-bold text-text">
                          {loading ? "—" : item.value}
                        </h2>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Refresh */}
                <button
                  onClick={fetchCandidates}
                  disabled={loading}
                  className="flex shrink-0 items-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RefreshCw
                    size={13}
                    className={loading ? "animate-spin" : ""}
                  />
                  {loading ? "Loading..." : "Refresh"}
                </button>
              </div>
            </div>

            {/* Table Content */}
            {loading ? (
              <LoadingSpinner message="Loading Candidates..." />
            ) : filteredCandidates.length === 0 ? (
              <div className="px-4 py-12 text-center">
                <h3 className="text-sm font-bold text-text">
                  No Candidates Found
                </h3>

                <p className="mt-2 text-xs text-text-muted">
                  Candidates who apply for your jobs will appear here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-center">
                  <thead className="bg-background">
                    <tr className="text-[11px] font-semibold uppercase text-text-muted">
                      <th className="px-4 py-3">Candidate</th>
                      <th className="px-4 py-3">Professional Details</th>
                      <th className="px-4 py-3">Experience</th>
                      <th className="px-4 py-3">Applications</th>
                      <th className="px-4 py-3">Latest Applied</th>
                      <th className="px-4 py-3">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-border">
                    {filteredCandidates.map((candidate) => (
                      <tr key={candidate._id} className="text-xs">
                        {/* Candidate */}
                        <td className="px-4 py-4">
                          <div className="flex items-center justify-center gap-2">
                            {candidate.profileImage ? (
                              <img
                                src={candidate.profileImage}
                                alt={candidate.name}
                                className="h-9 w-9 rounded-full border border-border object-cover"
                              />
                            ) : (
                              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-light font-bold text-primary">
                                {candidate.name?.charAt(0).toUpperCase() || "C"}
                              </div>
                            )}

                            <div className="min-w-0 text-left">
                              <p className="font-semibold text-text">
                                {candidate.name}
                              </p>

                              <p className="mt-1 text-text-muted">
                                {candidate.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Professional Details */}
                        <td className="px-4 py-4">
                          <p className="font-semibold text-text">
                            {candidate.profile?.professionalTitle || "N/A"}
                          </p>

                        

                          <p className="mt-1 text-text-muted">
                            {candidate.profile?.location || ""}
                          </p>
                        </td>

                        {/* experience  */}
                        <td className="px-4 py-4">
                        

                          <p className="mt-1 text-text-muted">
                            {candidate.profile?.experience || "Experience N/A"}
                          </p>

                         
                        </td>

                        {/* Applications */}
                        <td className="px-4 py-4">
                          <span className="rounded-full bg-primary-light px-3 py-1 font-semibold text-primary">
                            {candidate.applicationCount}
                          </span>
                        </td>

                        {/* Latest Applied */}
                        <td className="px-4 py-4 text-text-muted">
                          {formatDate(candidate.latestApplicationDate)}
                        </td>

                        {/* Action */}
                        <td className="px-4 py-4">
                          <Link
                            href={`/recruiter/candidates/${candidate._id}`}
                            title="View Candidate"
                            aria-label="View Candidate"
                            className="inline-flex rounded-lg border border-border p-2 text-primary transition hover:bg-primary-light"
                          >
                            <Eye size={16} />
                          </Link>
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
