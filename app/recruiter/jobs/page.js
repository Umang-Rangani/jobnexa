"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import RecruiterHeader from "@/components/layout/RecruiterHeader";
import axiosInstance from "@/lib/axios";
import { toast } from "sonner";
import { Eye, Pencil, Search, Trash2, X } from "lucide-react";
import DeleteConfirmModal from "@/components/common/DeleteConfirmModal";
import LoadingSpinner from "@/components/common/LoadingSpinner";

export default function ManageJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchJobs = async () => {
    try {
      setLoading(true);

      const response = await axiosInstance.get("/recruiter/jobs");

      setJobs(response.data.jobs || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load jobs.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (job) => {
    setSelectedJob(job);
    setShowDeleteModal(true);
  };

  const handleDeleteJob = async () => {
    if (!selectedJob || deleting) return;

    try {
      setDeleting(true);

      const response = await axiosInstance.delete(
        `/recruiter/jobs/${selectedJob._id}`,
      );

      toast.success(response.data.message || "Job deleted successfully!");

      setJobs((prevJobs) =>
        prevJobs.filter((job) => job._id !== selectedJob._id),
      );

      setShowDeleteModal(false);
      setSelectedJob(null);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete job.");
    } finally {
      setDeleting(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const getStatusClass = (status) => {
    const styles = {
      pending: "bg-amber-50 text-amber-700",
      approved: "bg-green-50 text-green-700",
      rejected: "bg-red-50 text-red-700",
      closed: "bg-slate-100 text-slate-700",
    };

    return styles[status] || "bg-slate-100 text-slate-700";
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const filteredJobs = jobs.filter((job) => {
    const searchValue = search.toLowerCase().trim();

    const matchesSearch =
      job.title?.toLowerCase().includes(searchValue) ||
      job.company?.companyName?.toLowerCase().includes(searchValue) ||
      job.location?.toLowerCase().includes(searchValue);

    const matchesStatus = statusFilter === "all" || job.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const counts = {
    total: jobs.length,
    pending: jobs.filter((job) => job.status === "pending").length,
    approved: jobs.filter((job) => job.status === "approved").length,
    rejected: jobs.filter((job) => job.status === "rejected").length,
    closed: jobs.filter((job) => job.status === "closed").length,
  };

  return (
    <>
      {/* Common Recruiter Header */}
      <RecruiterHeader />

      <main className="min-h-screen bg-background">
        <section className="space-y-5 px-3 py-5 sm:px-6 lg:px-8">
          {/* Jobs Table */}
          <div className="overflow-hidden rounded-xl border border-border bg-surface">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
              <div className="flex w-full flex-1 items-center gap-5">
                <div className="relative w-full max-w-md flex-1">
                  <Search
                    size={16}
                    className="absolute top-1/2 left-3 -translate-y-1/2 text-text-muted"
                  />

                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search jobs by title, company or location..."
                    className="w-full rounded-lg border border-border bg-background py-2 pr-3 pl-9 text-xs text-text outline-none transition placeholder:text-text-muted focus:border-primary"
                  />

                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      className="absolute top-1/2 right-3 -translate-y-1/2 text-text-muted transition hover:text-text"
                      aria-label="Clear search"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-lg border border-border bg-background px-3 py-2 text-xs text-text outline-none focus:border-primary"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                {/* Statistics */}
                <div className="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                  {[
                    { title: "Total Jobs", value: counts.total },
                    { title: "Pending", value: counts.pending },
                    { title: "Approved", value: counts.approved },
                    { title: "Rejected", value: counts.rejected },
                    { title: "Closed", value: counts.closed },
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

                {/* Refresh Button */}
                <button
                  onClick={fetchJobs}
                  disabled={loading}
                  className="shrink-0 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? "Loading..." : "↻ Refresh"}
                </button>
              </div>
            </div>

            {loading ? (
              <LoadingSpinner message="Loading Jobs..." />
            ) : filteredJobs.length === 0 ? (
              <div className="px-4 py-12 text-center">
                <h3 className="text-sm font-bold text-text">
                  {search ? "No Matching Jobs Found" : "No Jobs Posted Yet"}
                </h3>

                <p className="mt-2 text-xs text-text-muted">
                  {search
                    ? "Try searching with a different keyword."
                    : "Start by creating your first job opening."}
                </p>

                <Link
                  href="/recruiter/jobs/create"
                  className="mt-4 inline-block rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-white hover:bg-primary-hover"
                >
                  Post Your First Job
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full  text-center">
                  <thead className="bg-background">
                    <tr className="text-[11px] font-semibold uppercase text-text-muted">
                      <th className="px-4 py-3">Job Details</th>
                      <th className="px-4 py-3">Job Type</th>
                      <th className="px-4 py-3">Location</th>
                      <th className="px-4 py-3">Posted Date</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-border">
                    {filteredJobs.map((job) => (
                      <tr key={job._id} className="text-xs">
                        <td className="px-4 py-4">
                          <p className="font-semibold text-text">{job.title}</p>
                          <p className="mt-1 text-text-muted">
                            {job.company?.companyName || "Company"}
                          </p>
                        </td>

                        <td className="px-4 py-4">
                          <p className="text-text">{job.employmentType}</p>
                          <p className="mt-1 text-text-muted">{job.workMode}</p>
                        </td>

                        <td className="px-4 py-4 text-text">{job.location}</td>

                        <td className="px-4 py-4 text-text-muted">
                          {formatDate(job.createdAt)}
                        </td>

                        <td className="px-4 py-4">
                          <span
                            className={`rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ${getStatusClass(job.status)}`}
                          >
                            {job.status}
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex items-center justify-center gap-2">
                            {/* View */}
                            <Link
                              href={`/recruiter/jobs/${job._id}`}
                              title="View Job"
                              aria-label="View Job"
                              className="rounded-lg border border-border p-2 text-primary transition hover:bg-primary-light"
                            >
                              <Eye size={16} />
                            </Link>

                            {/* Edit */}
                            <Link
                              href={`/recruiter/jobs/${job._id}/edit`}
                              title="Edit Job"
                              aria-label="Edit Job"
                              className="rounded-lg border border-border p-2 text-green-600 transition hover:bg-green-50"
                            >
                              <Pencil size={16} />
                            </Link>

                            {/* Delete */}
                            {/* Delete */}
                            <button
                              type="button"
                              title="Delete Job"
                              aria-label="Delete Job"
                              onClick={() => handleDeleteClick(job)}
                              className="rounded-lg border border-border p-2 text-red-600 transition hover:bg-red-50"
                            >
                              <Trash2 size={16} />
                            </button>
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

        <DeleteConfirmModal
          isOpen={showDeleteModal}
          onClose={() => {
            if (deleting) return;

            setShowDeleteModal(false);
            setSelectedJob(null);
          }}
          onConfirm={handleDeleteJob}
          loading={deleting}
          title="Delete Job"
          message={`Are you sure you want to delete "${selectedJob?.title}"? This action cannot be undone.`}
        />
      </main>
    </>
  );
}
