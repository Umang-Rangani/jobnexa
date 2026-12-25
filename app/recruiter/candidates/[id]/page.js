"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  MapPin,
  BriefcaseBusiness,
  CalendarDays,
  FileText,
  Download,
  ExternalLink,
  RefreshCw,
  Building2,
  GraduationCap,
  Code,
  UserCircle,
} from "lucide-react";

import RecruiterHeader from "@/components/layout/RecruiterHeader";
import Breadcrumb from "@/components/common/Breadcrumb";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import axiosInstance from "@/lib/axios";
import { toast } from "sonner";

export default function CandidateDetailsPage() {
  const { id } = useParams();

  const [candidate, setCandidate] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch Candidate Details
  const fetchCandidateDetails = async () => {
    try {
      setLoading(true);

      const response = await axiosInstance.get(`/recruiter/candidates/${id}`);

      setCandidate(response.data.candidate);
    } catch (error) {
      setCandidate(null);

      toast.error(
        error.response?.data?.message || "Failed to load candidate details.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchCandidateDetails();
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

  const profile = candidate?.profile;

  return (
    <>
      <RecruiterHeader />

      <main className="min-h-screen bg-background">
        <section className="w-full px-3 py-5 sm:px-6 lg:px-8">
          {/* Page Heading */}
          <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-lg font-bold text-text">Candidate Details</h1>

            <div className="flex gap-5 justify-center items-center">
              <div className="flex items-center justify-center gap-2 rounded-lg bg-primary-light px-3 py-2">
                <p className="text-[11px] text-primary">Total Applications</p>

                <p className="text-lg font-bold text-primary">
                  {candidate.applicationCount || 0}
                </p>
              </div>
              <button
                type="button"
                onClick={fetchCandidateDetails}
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
              { label: "Candidates", href: "/recruiter/candidates" },
              { label: "Candidate Details" },
            ]}
          />

          {/* Loading */}
          {loading ? (
            <div className="mt-4 overflow-hidden rounded-xl border border-border bg-surface">
              <LoadingSpinner message="Loading Candidate Details..." />
            </div>
          ) : !candidate ? (
            /* Candidate Not Found */
            <div className="mt-4 rounded-xl border border-border bg-surface p-8 text-center">
              <User size={36} className="mx-auto mb-3 text-text-muted" />

              <h2 className="text-sm font-bold text-text">
                Candidate Not Found
              </h2>

              <p className="mt-2 text-xs text-text-muted">
                The requested candidate could not be found in your applications.
              </p>

              <Link
                href="/recruiter/candidates"
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover"
              >
                <ArrowLeft size={14} />
                Back to Candidates
              </Link>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {/* Candidate Overview */}
              <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-3">
                    {candidate.profileImage ? (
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
                        {candidate.name || "Candidate"}
                      </h2>

                      <p className="mt-1 flex items-center gap-2 text-xs text-text-muted">
                        <Mail size={14} />
                        {candidate.email || "N/A"}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-center justify-center">
                    <p className="mt-1 text-[11px] text-text-muted">
                      Member since {formatDate(candidate.createdAt)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Professional Profile */}
              <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
                <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-text">
                  <UserCircle size={17} className="text-primary" />
                  Professional Profile
                </h3>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {[
                    {
                      label: "Professional Title",
                      value: profile?.professionalTitle || "N/A",
                      icon: BriefcaseBusiness,
                    },
                    {
                      label: "Experience",
                      value: profile?.experience || "N/A",
                      icon: CalendarDays,
                    },
                    {
                      label: "Phone",
                      value: profile?.phone || "N/A",
                      icon: Phone,
                    },
                    {
                      label: "Location",
                      value: profile?.location || "N/A",
                      icon: MapPin,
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

                {/* Summary */}
                <div className="mt-4">
                  <h4 className="mb-2 text-xs font-semibold text-text">
                    Professional Summary
                  </h4>

                  <div className="rounded-lg border border-border p-3">
                    {profile?.summary ? (
                      <p className="whitespace-pre-wrap text-xs leading-6 text-text-muted">
                        {profile.summary}
                      </p>
                    ) : (
                      <p className="text-xs text-text-muted">
                        No professional summary added.
                      </p>
                    )}
                  </div>
                </div>

                {/* Skills */}
                <div className="mt-4">
                  <h4 className="mb-3 flex items-center gap-2 text-xs font-semibold text-text">
                    <Code size={15} className="text-primary" />
                    Skills
                  </h4>

                  {profile?.skills?.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {profile.skills.map((skill, index) => (
                        <span
                          key={`${skill}-${index}`}
                          className="rounded-full bg-primary-light px-3 py-1.5 text-[11px] font-medium text-primary"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-text-muted">No skills added.</p>
                  )}
                </div>

                {/* Profile Resume */}
                <div className="mt-4 border-t border-border pt-4">
                  <h4 className="mb-3 flex items-center gap-2 text-xs font-semibold text-text">
                    <FileText size={15} className="text-primary" />
                    Profile Resume
                  </h4>

                  {profile?.resume ? (
                    <a
                      href={profile.resume}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-xs font-semibold text-text transition hover:bg-primary-light hover:text-primary"
                    >
                      <ExternalLink size={14} />
                      View Profile Resume
                    </a>
                  ) : (
                    <p className="text-xs text-text-muted">
                      No profile resume uploaded.
                    </p>
                  )}
                </div>
              </div>

              {/* Application History */}
              <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-text">
                    <FileText size={17} className="text-primary" />
                    Application History
                  </h3>

                  <span className="rounded-full bg-primary-light px-3 py-1 text-[11px] font-semibold text-primary">
                    {candidate.applications?.length || 0} Applications
                  </span>
                </div>

                <div className="space-y-3">
                  {candidate.applications?.map((application) => {
                    const job = application.job;
                    const company = job?.company;

                    return (
                      <div
                        key={application._id}
                        className="rounded-lg border border-border p-3 sm:p-4"
                      >
                        {/* Job and Status */}
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h4 className="text-sm font-bold text-text">
                              {job?.title || "Job information unavailable"}
                            </h4>

                            <p className="mt-1 flex items-center gap-2 text-xs text-text-muted">
                              <Building2 size={13} />
                              {company?.companyName || "N/A"}
                            </p>
                          </div>

                          <span
                            className={`rounded-full px-3 py-1 text-[11px] font-semibold capitalize ${getStatusClass(application.status)}`}
                          >
                            {application.status || "Unknown"}
                          </span>
                        </div>

                        {/* Job Information */}
                        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                          {[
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
                            {
                              label: "Applied Date",
                              value: formatDate(application.createdAt),
                              icon: CalendarDays,
                            },
                          ].map((item) => {
                            const Icon = item.icon;

                            return (
                              <div
                                key={item.label}
                                className="rounded-lg border border-border p-3"
                              >
                                <div className="flex items-center gap-2">
                                  <Icon
                                    size={14}
                                    className="shrink-0 text-primary"
                                  />

                                  <p className="text-[11px] text-text-muted">
                                    {item.label}
                                  </p>
                                </div>

                                <p className="mt-2 break-words text-xs font-semibold text-text">
                                  {item.value}
                                </p>
                              </div>
                            );
                          })}
                        </div>

                        {/* Cover Letter */}
                        {application.coverLetter && (
                          <div className="mt-4 border-t border-border pt-3">
                            <p className="mb-2 text-xs font-semibold text-text">
                              Cover Letter
                            </p>

                            <p className="whitespace-pre-wrap text-xs leading-6 text-text-muted">
                              {application.coverLetter}
                            </p>
                          </div>
                        )}

                        {/* Submitted Resume and Details */}
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                          <div className="flex flex-wrap gap-2">
                            <Link
                              href={`/recruiter/applications/${application._id}`}
                              className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-xs font-semibold text-text transition hover:bg-primary-light hover:text-primary"
                            >
                              <ExternalLink size={14} />
                              Application Details
                            </Link>
                          </div>

                          {application.resume && (
                            <div className="flex gap-2">
                              <a
                                href={`/api/recruiter/applications/${application._id}/resume`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-xs font-semibold text-text transition hover:bg-background"
                              >
                                <ExternalLink size={14} />
                                View Resume
                              </a>

                              <a
                                href={`/api/recruiter/applications/${application._id}/resume?download=1`}
                                className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover"
                              >
                                <Download size={14} />
                                Download
                              </a>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Back Button */}
              <div>
                <Link
                  href="/recruiter/candidates"
                  className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-xs font-semibold text-text transition hover:bg-background"
                >
                  <ArrowLeft size={14} />
                  Back to Candidates
                </Link>
              </div>
            </div>
          )}
        </section>
      </main>
    </>
  );
}
