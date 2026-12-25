"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  User,
  Mail,
  BriefcaseBusiness,
  MapPin,
  CalendarDays,
  FileText,
  ExternalLink,
  RefreshCw,
  Building2,
  Clock,
  Video,
  MapPinned,
  ClipboardList,
  Pencil,
  XCircle,
  RotateCcw,
} from "lucide-react";

import RecruiterHeader from "@/components/layout/RecruiterHeader";
import Breadcrumb from "@/components/common/Breadcrumb";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import axiosInstance from "@/lib/axios";
import { toast } from "sonner";
import Image from "next/image";
import DeleteConfirmModal from "@/components/common/DeleteConfirmModal";

export default function InterviewDetailsPage() {
  const { id } = useParams();

  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);

  // cancel
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showReactivateModal, setShowReactivateModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // Fetch Interview Details
  const fetchInterviewDetails = async () => {
    try {
      setLoading(true);

      const response = await axiosInstance.get(`/recruiter/interviews/${id}`);

      setInterview(response.data.interview);
    } catch (error) {
      setInterview(null);

      toast.error(
        error.response?.data?.message || "Failed to load interview details.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Cancel Interview
  const handleCancelInterview = async () => {
    if (actionLoading) return;
    try {
      setActionLoading(true);

      const response = await axiosInstance.patch(
        `/recruiter/interviews/${id}`,
        { action: "cancel" },
      );

      toast.success(
        response.data.message || "Interview cancelled successfully.",
      );

      setShowCancelModal(false);

      await fetchInterviewDetails();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to cancel interview.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  // Reactivate Interview
  const handleReactivateInterview = async () => {
    if (actionLoading) return;
    try {
      setActionLoading(true);

      const response = await axiosInstance.patch(
        `/recruiter/interviews/${id}`,
        { action: "reactivate" },
      );

      toast.success(
        response.data.message || "Interview reactivated successfully.",
      );

      setShowReactivateModal(false);

      await fetchInterviewDetails();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to reactivate interview.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchInterviewDetails();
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

  // Format Time
  const formatTime = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const candidate = interview?.candidate;
  const job = interview?.job;
  const company = job?.company;
  const application = interview?.application;

  const isCancelled = interview?.status === "cancelled";
  const isCompleted = interview?.status === "completed";

  const statusTheme = isCancelled
    ? {
        card: "bg-red-50/50 border-red-200",
        heading: "text-red-800",
        text: "text-red-700",
        muted: "text-red-500",
        icon: "text-red-500",
        badge: "bg-red-100 text-red-700",
      }
    : isCompleted
      ? {
          card: "bg-green-50/50 border-green-200",
          heading: "text-green-800",
          text: "text-green-700",
          muted: "text-green-600",
          icon: "text-green-600",
          badge: "bg-green-100 text-green-700",
        }
      : {
          card: "bg-surface border-border",
          heading: "text-text",
          text: "text-text",
          muted: "text-text-muted",
          icon: "text-text-muted",
          badge: "bg-blue-100 text-blue-700",
        };

  return (
    <>
      {/* Common Recruiter Header */}
      <RecruiterHeader />

      <main className="min-h-screen bg-background">
        <section className="w-full px-3 py-5 sm:px-6 lg:px-8">
          {/* Page Heading */}
          <div className="mb-2 flex  items-center justify-between gap-3">
            <h1 className="text-lg font-bold text-text">Interview Details</h1>

            <div className="flex gap-5 items-center justify-center">
              {/* Interview Actions */}
              {interview && (
                <div className="flex items-center gap-2">
                  {["scheduled", "rescheduled"].includes(interview.status) && (
                    <>
                      <Link
                        href={`/recruiter/interviews/${id}/edit`}
                        className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover"
                      >
                        <Pencil size={14} />
                        Edit Interview
                      </Link>

                      <button
                        type="button"
                        onClick={() => setShowCancelModal(true)}
                        className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-3 py-2 text-xs font-semibold text-white transition hover:bg-orange-600"
                      >
                        <XCircle size={14} />
                        Cancel
                      </button>
                    </>
                  )}

                  {interview.status === "cancelled" && (
                    <button
                      type="button"
                      onClick={() => setShowReactivateModal(true)}
                      className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-green-700"
                    >
                      <RotateCcw size={14} />
                      Reactivate
                    </button>
                  )}
                </div>
              )}
              {/* Refresh */}
              <button
                type="button"
                onClick={fetchInterviewDetails}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-2 py-1.5 text-[10px] font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCw
                  size={13}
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
              { label: "Interviews", href: "/recruiter/interviews" },
              { label: "Interview Details" },
            ]}
          />

          {/* Main Interview Details Card */}
          {loading ? (
            <div className="mt-4 overflow-hidden rounded-xl border border-border bg-surface">
              <LoadingSpinner message="Loading Interview Details..." />
            </div>
          ) : !interview ? (
            <div className="mt-4 rounded-xl border border-border bg-surface p-8 text-center">
              <CalendarDays
                size={36}
                className="mx-auto mb-3 text-text-muted"
              />

              <h2 className="text-sm font-bold text-text">
                Interview Not Found
              </h2>

              <p className="mt-2 text-xs text-text-muted">
                The requested interview could not be found.
              </p>

              <Link
                href="/recruiter/interviews"
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover"
              >
                <ArrowLeft size={14} />
                Back to Interviews
              </Link>
            </div>
          ) : (
            <div
              className={`mt-4 rounded-xl border p-4 transition-colors sm:p-5 ${statusTheme.card}`}
            >
              {/* Candidate Overview */}
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
                <div className="flex min-w-0 items-center gap-3">
                  {candidate?.profileImage ? (
                    <Image
                      src={candidate.profileImage}
                      alt={candidate.name || "Candidate"}
                      width={56}
                      height={56}
                      className="h-14 w-14 shrink-0 rounded-full border border-border object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary">
                      <User size={26} />
                    </div>
                  )}

                  <div className="min-w-0">
                    <h2
                      className={`text-base font-bold ${statusTheme.heading}`}
                    >
                      {candidate?.name || "Candidate information unavailable"}
                    </h2>

                    <p
                      className={`mt-1 flex items-center gap-2 text-xs ${statusTheme.muted}`}
                    >
                      <Mail size={14} className={statusTheme.icon} />
                      {candidate?.email || "N/A"}
                    </p>
                  </div>
                </div>

                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                    isCancelled || isCompleted
                      ? statusTheme.badge
                      : interview.status === "rescheduled"
                        ? "bg-amber-50 text-amber-700"
                        : statusTheme.badge
                  }`}
                >
                  {interview.status || "Unknown"}
                </span>
              </div>

              {/* Interview Information */}
              <div className="py-5">
                <h3
                  className={`mb-4 flex items-center gap-2 text-sm font-bold ${statusTheme.heading}`}
                >
                  <CalendarDays size={17} className={statusTheme.icon} />
                  Interview Information
                </h3>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {[
                    {
                      label: "Interview ID",
                      value: interview._id,
                      icon: FileText,
                    },
                    {
                      label: "Interview Title",
                      value: interview.title,
                      icon: ClipboardList,
                    },
                    {
                      label: "Interview Date",
                      value: formatDate(interview.interviewDate),
                      icon: CalendarDays,
                    },
                    {
                      label: "Interview Time",
                      value: formatTime(interview.interviewDate),
                      icon: Clock,
                    },
                    {
                      label: "Duration",
                      value: `${interview.duration || 30} Minutes`,
                      icon: Clock,
                    },
                    {
                      label: "Interview Mode",
                      value: interview.interviewMode,
                      icon:
                        interview.interviewMode === "Online"
                          ? Video
                          : MapPinned,
                    },
                  ].map((item) => {
                    const Icon = item.icon;

                    return (
                      <div
                        key={item.label}
                        className={`flex items-start gap-3 rounded-lg border p-3 ${statusTheme.card}`}
                      >
                        <div className={`rounded-lg p-2 ${statusTheme.badge}`}>
                          <Icon size={16} className={statusTheme.icon} />
                        </div>

                        <div className="min-w-0">
                          <p className={`text-[11px] ${statusTheme.muted}`}>
                            {item.label}
                          </p>

                          <p
                            className={`mt-1 break-all text-xs font-semibold ${statusTheme.text}`}
                          >
                            {item.value || "N/A"}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Job Information */}
              <div className="border-t border-border py-5">
                <h3
                  className={`mb-4 flex items-center gap-2 text-sm font-bold ${statusTheme.heading}`}
                >
                  <BriefcaseBusiness size={17} className={statusTheme.icon} />
                  Job Information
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
                        className={`flex items-start gap-3 rounded-lg border p-3 ${statusTheme.card}`}
                      >
                        <div className={`rounded-lg p-2 ${statusTheme.badge}`}>
                          <Icon size={16} className={statusTheme.icon} />
                        </div>
                        <div className="min-w-0">
                          <p className={`text-[11px] ${statusTheme.muted}`}>
                            {item.label}
                          </p>

                          <p
                            className={`mt-1 wrap-break-words text-xs font-semibold ${statusTheme.text}`}
                          >
                            {item.value}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Application Information */}
              <div className="border-t border-border py-5">
                <h3
                  className={`mb-4 flex items-center gap-2 text-sm font-bold ${statusTheme.heading}`}
                >
                  <FileText size={17} className={statusTheme.icon} />
                  Application Information
                </h3>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className={`rounded-lg border p-3 ${statusTheme.card}`}>
                    <p className={`text-[11px] ${statusTheme.muted}`}>
                      Application ID
                    </p>

                    <p
                      className={`mt-1 break-all text-xs font-semibold ${statusTheme.text}`}
                    >
                      {application?._id || "N/A"}
                    </p>
                  </div>

                  <div className={`rounded-lg border p-3 ${statusTheme.card}`}>
                    <p className={`text-[11px] ${statusTheme.muted}`}>
                      Application Status
                    </p>

                    <p
                      className={`mt-1 text-xs font-semibold capitalize ${statusTheme.text}`}
                    >
                      {application?.status || "N/A"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Interview Meeting Details */}
              <div className="border-t border-border py-5">
                <h3
                  className={`mb-4 flex items-center gap-2 text-sm font-bold ${statusTheme.heading}`}
                >
                  {interview.interviewMode === "Online" ? (
                    <Video size={17} className={statusTheme.icon} />
                  ) : (
                    <MapPinned size={17} className={statusTheme.icon} />
                  )}

                  {interview.interviewMode === "Online"
                    ? "Online Meeting Details"
                    : "Offline Interview Location"}
                </h3>

                <div className={`rounded-lg border p-3 ${statusTheme.card}`}>
                  {interview.interviewMode === "Online" ? (
                    interview.meetingLink ? (
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className={`text-[11px] ${statusTheme.muted}`}>
                            Meeting Link
                          </p>

                          <p
                            className={`mt-1 break-all text-xs font-semibold ${statusTheme.text}`}
                          >
                            {interview.meetingLink}
                          </p>
                        </div>

                        <a
                          href={interview.meetingLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover"
                        >
                          <ExternalLink size={14} />
                          Join Meeting
                        </a>
                      </div>
                    ) : (
                      <p className={`text-xs ${statusTheme.muted}`}>
                        No meeting link provided.
                      </p>
                    )
                  ) : (
                    <div>
                      <p className={`text-[11px] ${statusTheme.muted}`}>
                        Interview Location
                      </p>

                      <p
                        className={`mt-1 flex items-center gap-2 text-xs font-semibold ${statusTheme.text}`}
                      >
                        <MapPin size={14} className={statusTheme.icon} />
                        {interview.location || "N/A"}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Interview Notes */}
              <div className="border-t border-border pt-5">
                <h3
                  className={`mb-4 flex items-center gap-2 text-sm font-bold ${statusTheme.heading}`}
                >
                  <FileText size={17} className={statusTheme.icon} />
                  Interview Notes
                </h3>

                <div className={`rounded-lg border p-3 ${statusTheme.card}`}>
                  {interview.notes ? (
                    <p
                      className={`whitespace-pre-wrap text-xs leading-6 ${statusTheme.muted}`}
                    >
                      {interview.notes}
                    </p>
                  ) : (
                    <p className={`text-xs ${statusTheme.muted}`}>
                      No interview notes available.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Cancel Interview Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        onConfirm={handleCancelInterview}
        loading={actionLoading}
        title="Cancel Interview"
        message="Are you sure you want to cancel this interview?"
        confirmText="Cancel Interview"
        loadingText="Cancelling..."
        confirmColor="orange"
      />

      {/* Reactivate Interview Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={showReactivateModal}
        onClose={() => setShowReactivateModal(false)}
        onConfirm={handleReactivateInterview}
        loading={actionLoading}
        title="Reactivate Interview"
        message="Are you sure you want to reactivate this interview?"
        confirmText="Reactivate"
        loadingText="Reactivating..."
        confirmColor="green"
      />
    </>
  );
}
