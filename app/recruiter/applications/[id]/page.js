"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  User,
  Mail,
  BriefcaseBusiness,
  MapPin,
  CalendarDays,
  FileText,
  Download,
  ExternalLink,
  RefreshCw,
  Building2,
} from "lucide-react";

import RecruiterHeader from "@/components/layout/RecruiterHeader";
import Breadcrumb from "@/components/common/Breadcrumb";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import axiosInstance from "@/lib/axios";
import { toast } from "sonner";

export default function ApplicationDetailsPage() {
  const { id } = useParams();
  const router = useRouter();

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);

  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("");

  // Fetch Application Details
  const fetchApplicationDetails = async () => {
    try {
      setLoading(true);

      const response = await axiosInstance.get(`/recruiter/applications/${id}`);

      setApplication(response.data.application);
      setSelectedStatus(response.data.application.status);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to load application details.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Update Application Status
  const handleStatusUpdate = async () => {
    try {
      setUpdatingStatus(true);

      const response = await axiosInstance.patch(
        `/recruiter/applications/${id}`,
        { status: selectedStatus },
      );

      setApplication(response.data.application);
      toast.success("Application status updated successfully.");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update application status.",
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  useEffect(() => {
    if (id) fetchApplicationDetails();
  }, [id]);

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

  const candidate = application?.candidate;
  const job = application?.job;
  const company = job?.company;

  return (
    <>
      {/* Common Recruiter Header */}
      <RecruiterHeader />

      <main className="min-h-screen bg-background">
        <section className="w-full px-3 py-5 sm:px-6 lg:px-8">
          {/* Page Heading */}
          <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-lg font-bold text-text">Application Details</h1>

            <div className="flex items-center gap-2">
              {/* Refresh */}
              <button
                type="button"
                onClick={fetchApplicationDetails}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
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
              { label: "Applications", href: "/recruiter/applications" },
              { label: "Application Details" },
            ]}
          />

          {/* Main Application Details Card */}
          {loading ? (
            <div className="mt-4 overflow-hidden rounded-xl border border-border bg-surface">
              <LoadingSpinner message="Loading Application Details..." />
            </div>
          ) : !application ? (
            <div className="mt-4 rounded-xl border border-border bg-surface p-8 text-center">
              <FileText size={36} className="mx-auto mb-3 text-text-muted" />

              <h2 className="text-sm font-bold text-text">
                Application Not Found
              </h2>

              <p className="mt-2 text-xs text-text-muted">
                The requested application could not be found.
              </p>

              <Link
                href="/recruiter/applications"
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover"
              >
                <ArrowLeft size={14} />
                Back to Applications
              </Link>
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-border bg-surface p-4 sm:p-5">
              {/* Candidate Overview */}
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
                <div className="flex min-w-0 items-center gap-3">
                  {candidate?.profileImage ? (
                    <img
                      src={candidate.profileImage}
                      alt={candidate.name || "Candidate"}
                      className="h-14 w-14 shrink-0 rounded-full border border-border object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary">
                      <User size={26} />
                    </div>
                  )}

                  <div className="min-w-0">
                    <h2 className="text-base font-bold text-text">
                      {candidate?.name || "Candidate information unavailable"}
                    </h2>

                    <p className="mt-1 flex items-center gap-2 text-xs text-text-muted">
                      <Mail size={14} />
                      {candidate?.email || "N/A"}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${getStatusClass(application.status)}`}
                  >
                    {application.status || "Unknown"}
                  </span>

                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    disabled={updatingStatus}
                    className="rounded-lg border border-border bg-background px-3 py-2 text-xs text-text outline-none focus:border-primary"
                  >
                    <option value="pending">Pending</option>
                    <option value="reviewed">Reviewed</option>
                    <option value="shortlisted">Shortlisted</option>
                    <option value="rejected">Rejected</option>
                  </select>

                  <button
                    type="button"
                    onClick={handleStatusUpdate}
                    disabled={
                      updatingStatus || selectedStatus === application.status
                    }
                    className="rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {updatingStatus ? "Updating..." : "Update Status"}
                  </button>
                </div>
              </div>

              {/* Application Information */}
              <div className="py-5">
                <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-text">
                  <FileText size={17} className="text-primary" />
                  Application Information
                </h3>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-border p-3">
                    <p className="text-[11px] text-text-muted">
                      Application ID
                    </p>

                    <p className="mt-1 break-all text-xs font-semibold text-text">
                      {application._id}
                    </p>
                  </div>

                  <div className="rounded-lg border border-border p-3">
                    <p className="text-[11px] text-text-muted">Applied Date</p>

                    <p className="mt-1 flex items-center gap-2 text-xs font-semibold text-text">
                      <CalendarDays size={14} className="text-primary" />
                      {formatDate(application.createdAt)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Applied Job Information */}
              <div className="border-t border-border py-5">
                <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-text">
                  <BriefcaseBusiness size={17} className="text-primary" />
                  Applied Job Information
                </h3>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {[
                    {
                      label: "Job Title",
                      value: job?.title || "N/A",
                      icon: BriefcaseBusiness,
                    },
                    {
                      label: "Company",
                      value: company?.companyName || "N/A",
                      icon: Building2,
                    },
                    {
                      label: "Location",
                      value: job?.location || "N/A",
                      icon: MapPin,
                    },
                    {
                      label: "Employment Type",
                      value: job?.employmentType || "N/A",
                      icon: BriefcaseBusiness,
                    },
                    {
                      label: "Work Mode",
                      value: job?.workMode || "N/A",
                      icon: Building2,
                    },
                  ].map((item) => {
                    const Icon = item.icon;

                    return (
                      <div
                        key={item.label}
                        className="flex items-start gap-3 rounded-lg border border-border p-3"
                      >
                        <div className="rounded-lg bg-primary-light p-2 text-primary">
                          <Icon size={16} />
                        </div>

                        <div className="min-w-0">
                          <p className="text-[11px] text-text-muted">
                            {item.label}
                          </p>

                          <p className="mt-1 break-words text-xs font-semibold text-text">
                            {item.value}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Cover Letter */}
              <div className="border-t border-border py-5">
                <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-text">
                  <FileText size={17} className="text-primary" />
                  Cover Letter
                </h3>

                <div className="rounded-lg border border-border p-3">
                  {application.coverLetter ? (
                    <p className="whitespace-pre-wrap text-xs leading-6 text-text-muted">
                      {application.coverLetter}
                    </p>
                  ) : (
                    <p className="text-xs text-text-muted">
                      Candidate has not submitted a cover letter.
                    </p>
                  )}
                </div>
              </div>

              {/* Candidate Resume */}
              <div className="border-t border-border pt-5">
                <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-text">
                  <FileText size={17} className="text-primary" />
                  Candidate Resume
                </h3>

                {application.resume ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-background p-3">
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-primary-light p-2.5 text-primary">
                        <FileText size={21} />
                      </div>

                      <div>
                        <p className="text-xs font-semibold text-text">
                          Candidate Resume
                        </p>

                        <p className="mt-1 text-[11px] text-text-muted">
                          View or download submitted resume
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <a
                        href={`/api/recruiter/applications/${id}/resume`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-xs font-semibold text-text transition hover:bg-background"
                      >
                        <ExternalLink size={14} />
                        View
                      </a>

                      <a
                        href={`/api/recruiter/applications/${id}/resume?download=1`}
                        className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover"
                      >
                        <Download size={14} />
                        Download
                      </a>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-text-muted">
                    No resume has been submitted.
                  </p>
                )}
              </div>
            </div>
          )}
        </section>
      </main>
    </>
  );
}
