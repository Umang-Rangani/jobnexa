"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import axiosInstance from "@/lib/axios";
import { toast } from "sonner";
import {
  BriefcaseBusiness,
  Building2,
  MapPin,
  CalendarDays,
  Eye,
  CheckCircle,
  XCircle,
  RefreshCw,
  ClipboardList,
} from "lucide-react";

import LoadingSpinner from "@/components/common/LoadingSpinner";
import AdminHeader from "@/components/layout/AdminHeader";

export default function AdminJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  // Fetch Pending Jobs
  const fetchPendingJobs = async () => {
    try {
      setLoading(true);

      const response = await axiosInstance.get("/admin/jobs");

      setJobs(response.data.jobs || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to fetch pending jobs.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingJobs();
  }, []);

  // Approve / Reject Job
  const handleJobStatus = async (jobId, status) => {
    try {
      setUpdatingId(jobId);

      const response = await axiosInstance.patch(`/admin/jobs/${jobId}`, {
        status,
      });

      toast.success(response.data.message);

      setJobs((prevJobs) => prevJobs.filter((job) => job._id !== jobId));
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update job status.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Reusable Admin Header */}
      <AdminHeader />

      <main className="mx-auto space-y-5 px-4 py-6 sm:px-6">
        {/* Pending Count */}
        <div className="rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-yellow-100 p-3 text-yellow-700">
              <BriefcaseBusiness size={22} />
            </div>

            <div>
              <p className="text-sm text-text-muted">Pending Approval</p>

              <h2 className="text-2xl font-bold text-text">{jobs.length}</h2>
            </div>
          </div>
        </div>

        {/* Jobs List */}
        <section className="overflow-hidden rounded-xl border border-border bg-surface">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
            <div className="flex items-center gap-2">
              <ClipboardList size={19} className="text-primary" />

              <h2 className="font-semibold text-text">
                Pending Job Applications
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-700">
                {jobs.length} Pending
              </span>

              <button
                type="button"
                onClick={fetchPendingJobs}
                disabled={loading || updatingId !== null}
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-text transition hover:bg-background disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCw
                  size={15}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>
          </div>

          {loading ? (
            <div className="py-12">
              <LoadingSpinner message="Loading pending jobs..." />
            </div>
          ) : jobs.length === 0 ? (
            <div className="px-5 py-14 text-center">
              <BriefcaseBusiness
                size={42}
                className="mx-auto mb-3 text-text-muted"
              />

              <h3 className="font-semibold text-text">No Pending Jobs</h3>

              <p className="mt-1 text-sm text-text-muted">
                All submitted jobs have been reviewed.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {jobs.map((job) => (
                <div
                  key={job._id}
                  className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between"
                >
                  {/* Job Information */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start gap-3">
                      {job.company?.logo ? (
                        <img
                          src={job.company.logo}
                          alt={job.company.companyName || "Company"}
                          className="h-12 w-12 shrink-0 rounded-lg border border-border object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
                          <Building2 size={22} />
                        </div>
                      )}

                      <div className="min-w-0">
                        <h3 className="font-semibold text-text">{job.title}</h3>

                        <p className="mt-1 text-sm text-text-muted">
                          {job.company?.companyName || "Company not available"}
                        </p>

                        <p className="mt-1 break-all text-xs text-text-muted">
                          Recruiter: {job.recruiter?.name || "N/A"}
                          {" · "}
                          {job.recruiter?.email || ""}
                        </p>
                      </div>
                    </div>

                    {/* Job Meta Information */}
                    <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-text-muted">
                      <span className="flex items-center gap-1.5">
                        <MapPin size={14} />
                        {job.location}
                      </span>

                      <span className="flex items-center gap-1.5">
                        <BriefcaseBusiness size={14} />
                        {job.employmentType}
                      </span>

                      <span className="flex items-center gap-1.5">
                        <CalendarDays size={14} />
                        {new Date(job.createdAt).toLocaleDateString("en-IN")}
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/admin/jobs/${job._id}`}
                      className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium text-text transition hover:bg-background"
                    >
                      <Eye size={16} />
                      View
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleJobStatus(job._id, "approved")}
                      disabled={updatingId !== null}
                      className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <CheckCircle size={16} />

                      {updatingId === job._id ? "Updating..." : "Approve"}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleJobStatus(job._id, "rejected")}
                      disabled={updatingId !== null}
                      className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <XCircle size={16} />

                      {updatingId === job._id ? "Updating..." : "Reject"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
