"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BriefcaseBusiness,
  Building2,
  MapPin,
  CalendarDays,
  Clock,
  Eye,
  Trash2,
} from "lucide-react";

import axiosInstance from "@/lib/axios";
import { toast } from "sonner";

import Breadcrumb from "@/components/common/Breadcrumb";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import CandidateHeader from "@/components/layout/CandidateHeader";
import Image from "next/image";

export default function CandidateSavedJobsPage() {
  const [savedJobs, setSavedJobs] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState(null);

  // Fetch Saved Jobs
  useEffect(() => {
    const fetchSavedJobs = async () => {
      try {
        const response = await axiosInstance.get("/candidate/saved-jobs");

        setSavedJobs(response.data.savedJobs || []);
        setUser(response.data.user || null);
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Failed to load saved jobs.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchSavedJobs();
  }, []);

  // Format Salary
  const formatSalary = (job) => {
    if (!job.salaryMin && !job.salaryMax) return "Not disclosed";

    const format = (value) =>
      value ? `₹${value.toLocaleString("en-IN")}` : "";

    if (job.salaryMin && job.salaryMax) {
      return `${format(job.salaryMin)} - ${format(job.salaryMax)}`;
    }

    return format(job.salaryMin || job.salaryMax);
  };

  // Remove Saved Job
  const handleRemove = async (jobId) => {
    if (removingId) return;

    try {
      setRemovingId(jobId);

      await axiosInstance.delete("/candidate/saved-jobs", {
        data: { jobId },
      });

      setSavedJobs((previous) =>
        previous.filter((item) => item.job?._id !== jobId),
      );

      toast.success("Job removed from saved jobs.");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to remove saved job.",
      );
    } finally {
      setRemovingId(null);
    }
  };

  if (loading) {
    return (
      <>
        <CandidateHeader userName="Candidate" />
        <LoadingSpinner message="Loading saved jobs..." />
      </>
    );
  }

  return (
    <>
      <CandidateHeader userName={user?.name || "Candidate"} />

      <main className="min-h-screen bg-background">
        <section className="w-full px-3 py-5 sm:px-6 lg:px-8">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-lg font-bold text-text">Saved Jobs</h1>

            <div className="flex flex-wrap items-center gap-2">
              <div className="rounded-lg border border-border bg-surface px-3 py-2 flex justify-center items-center gap-2">
                <p className="text-[11px] text-text-muted">Total Saved Jobs</p>
                <p className="text-lg font-bold text-text">
                  {savedJobs.length}
                </p>
              </div>

              <div className="rounded-lg border border-border bg-surface px-3 py-2 flex justify-center items-center gap-2">
                <p className="text-[11px] text-text-muted">Active Jobs</p>
                <p className="text-lg font-bold text-text">
                  {
                    savedJobs.filter(
                      (item) =>
                        item.job?.isActive && item.job?.status === "approved",
                    ).length
                  }
                </p>
              </div>

              <Link
                href="/jobs"
                className="rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-primary-hover"
              >
                Find More Jobs
              </Link>
            </div>
          </div>

          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Candidate", href: "/candidate/dashboard" },
              { label: "Saved Jobs" },
            ]}
          />

          {/* Empty State */}
          {savedJobs.length === 0 ? (
            <div className="rounded-xl border border-border bg-surface px-5 py-12 text-center">
              <BriefcaseBusiness
                size={38}
                className="mx-auto text-text-muted"
              />

              <h2 className="mt-3 text-sm font-bold text-text">
                No Saved Jobs Found
              </h2>

              <p className="mt-2 text-xs text-text-muted">
                You have not saved any jobs yet. Explore jobs and save the ones
                you like.
              </p>

              <Link
                href="/jobs"
                className="mt-4 inline-flex rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover"
              >
                Explore Jobs
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {savedJobs.map((item) => {
                const job = item.job;

                if (!job) return null;

                const company = job.company;

                return (
                  <div
                    key={item._id}
                    className="rounded-lg border border-border bg-surface p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-background">
                          {company?.logo ? (
                            <Image
                              src={company.logo}
                              alt={company.companyName || "Company"}
                              width={40}
                              height={40}
                              className="h-full w-full rounded-lg object-cover"
                            />
                          ) : (
                            <Building2 size={18} className="text-text-muted" />
                          )}
                        </div>

                        <div className="min-w-0">
                          <h2 className="break-words text-sm font-bold text-text">
                            {job.title}
                          </h2>
                          <p className="mt-0.5 text-xs text-text-muted">
                            {company?.companyName || "Company"}
                          </p>
                        </div>
                      </div>

                      <span className="rounded-full bg-primary-light px-2.5 py-1 text-[10px] font-semibold text-primary">
                        Saved
                      </span>
                    </div>

                    <div className="my-2.5 grid grid-cols-2 gap-x-3 gap-y-2 border-y border-border py-2.5 sm:grid-cols-4">
                      <div className="flex items-center gap-1.5 text-xs text-text-muted">
                        <MapPin size={13} className="shrink-0" />
                        <span>{job.location}</span>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs text-text-muted">
                        <BriefcaseBusiness size={13} className="shrink-0" />
                        <span>{job.employmentType}</span>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs text-text-muted">
                        <Clock size={13} className="shrink-0" />
                        <span>{job.workMode}</span>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs text-text-muted">
                        <CalendarDays size={13} className="shrink-0" />
                        <span>
                          Saved:{" "}
                          {new Date(item.createdAt).toLocaleDateString("en-IN")}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-text">
                        {formatSalary(job)}
                      </p>

                      <div className="flex gap-2">
                        <Link
                          href={`/jobs/${job._id}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-text transition hover:bg-background"
                        >
                          <Eye size={13} />
                          View Job
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleRemove(job._id)}
                          disabled={removingId !== null}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <Trash2 size={13} />
                          {removingId === job._id ? "Removing..." : "Remove"}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </>
  );
}
