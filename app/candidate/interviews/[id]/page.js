"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";

import CandidateHeader from "@/components/layout/CandidateHeader";
import Breadcrumb from "@/components/common/Breadcrumb";
import LoadingSpinner from "@/components/common/LoadingSpinner";

import axiosInstance from "@/lib/axios";
import { toast } from "sonner";

import {
  ArrowLeft,
  CalendarDays,
  Clock,
  MapPin,
  Video,
  Building2,
  BriefcaseBusiness,
  UserRound,
  Mail,
  FileText,
  ExternalLink,
} from "lucide-react";

export default function CandidateInterviewDetailsPage() {
  const { id } = useParams();

  const [interview, setInterview] = useState(null);
  const [userName, setUserName] = useState("Candidate");
  const [loading, setLoading] = useState(true);

  // Fetch Interview Details
  useEffect(() => {
    const fetchInterviewDetails = async () => {
      try {
        const response = await axiosInstance.get(`/candidate/interviews/${id}`);

        setInterview(response.data.interview);
        setUserName(response.data.user?.name || "Candidate");
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Failed to load interview details.",
        );
      } finally {
        setLoading(false);
      }
    };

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

  // Status Styles
  const getStatusStyle = (status) => {
    const styles = {
      scheduled: "bg-primary-light text-primary",
      completed: "bg-green-50 text-green-700",
      cancelled: "bg-red-50 text-red-600",
      rescheduled: "bg-amber-50 text-amber-700",
    };

    return styles[status] || "bg-background text-text-muted";
  };

  if (loading) {
    return (
      <>
        <CandidateHeader userName={userName} />

        <main className="flex min-h-[70vh] items-center justify-center bg-background px-4">
          <LoadingSpinner message="Loading Interview Details..." />
        </main>
      </>
    );
  }

  if (!interview) {
    return (
      <>
        <CandidateHeader userName={userName} />

        <main className="min-h-screen bg-background px-3 py-8 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl rounded-xl border border-border bg-surface p-8 text-center">
            <CalendarDays size={38} className="mx-auto text-text-muted" />

            <h2 className="mt-3 font-bold text-text">Interview Not Found</h2>

            <p className="mt-2 text-sm text-text-muted">
              The requested interview could not be found.
            </p>

            <Link
              href="/candidate/interviews"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover"
            >
              <ArrowLeft size={15} />
              Back to Interviews
            </Link>
          </div>
        </main>
      </>
    );
  }

  const job = interview.job;
  const company = job?.company;
  const recruiter = interview.recruiter;

  const isCancelled = interview.status === "cancelled";
  const isOnline = interview.interviewMode === "Online";

  return (
    <>
      <CandidateHeader userName={userName} />

      <main className="min-h-screen bg-background">
        <section className="w-full px-3 py-5 sm:px-6 lg:px-8">
          {/* Page Heading */}
          <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-lg font-bold text-text">Interview Details</h1>

          </div>

          {/* Breadcrumb */}
          <Breadcrumb
            items={[
              { label: "Candidate", href: "/candidate/dashboard" },
              { label: "Interviews", href: "/candidate/interviews" },
              { label: "Interview Details" },
            ]}
          />

          {/* Main Interview Details Card */}
          <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
            {/* Interview Overview */}
            <div
              className={`flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5 ${
                isCancelled ? "rounded-lg bg-red-50/50 p-3" : ""
              }`}
            >
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-xs font-medium text-text-muted">
                  <Building2 size={14} />
                  {company?.companyName || "Company"}
                </p>

                <h2 className="mt-2 text-lg font-bold text-text">
                  {interview.title}
                </h2>

                <p className="mt-1 text-xs text-text-muted">
                  {job?.title || "Job information unavailable"}
                </p>
              </div>

              <span
                className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${getStatusStyle(interview.status)}`}
              >
                {interview.status}
              </span>
            </div>

            {/* Cancelled Notice */}
            {isCancelled && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                This interview has been cancelled. You cannot join this
                interview.
              </div>
            )}

            {/* Job & Company Information */}
            <div className="border-b border-border py-5">
              <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-text">
                <BriefcaseBusiness size={17} className="text-primary" />
                Job & Company Information
              </h2>

              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-background">
                  {company?.logo ? (
                    <Image
                      src={company.logo}
                      alt={company.companyName || "Company"}
                      width={48}
                      height={48}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <Building2 size={22} className="text-text-muted" />
                  )}
                </div>

                <div>
                  <p className="text-sm font-bold text-text">
                    {company?.companyName || "Company Not Available"}
                  </p>

                  <p className="mt-1 text-xs text-text-muted">
                    {job?.title || "Job information unavailable"}
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div className="flex items-start gap-3 rounded-lg border border-border p-3">
                  <div className="rounded-lg bg-primary-light p-2 text-primary">
                    <MapPin size={17} />
                  </div>

                  <div>
                    <p className="text-[11px] text-text-muted">Location</p>
                    <p className="mt-1 text-sm font-semibold text-text">
                      {job?.location || "N/A"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-lg border border-border p-3">
                  <div className="rounded-lg bg-primary-light p-2 text-primary">
                    <BriefcaseBusiness size={17} />
                  </div>

                  <div>
                    <p className="text-[11px] text-text-muted">
                      Employment Type
                    </p>
                    <p className="mt-1 text-sm font-semibold text-text">
                      {job?.employmentType || "N/A"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-lg border border-border p-3">
                  <div className="rounded-lg bg-primary-light p-2 text-primary">
                    <Building2 size={17} />
                  </div>

                  <div>
                    <p className="text-[11px] text-text-muted">Work Mode</p>
                    <p className="mt-1 text-sm font-semibold text-text">
                      {job?.workMode || "N/A"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Interview Schedule */}
            <div className="border-b border-border py-5">
              <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-text">
                <CalendarDays size={17} className="text-primary" />
                Interview Schedule
              </h2>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div className="flex items-start gap-3 rounded-lg border border-border p-3">
                  <div className="rounded-lg bg-primary-light p-2 text-primary">
                    <CalendarDays size={17} />
                  </div>

                  <div>
                    <p className="text-[11px] text-text-muted">
                      Interview Date
                    </p>
                    <p className="mt-1 text-sm font-semibold text-text">
                      {formatDate(interview.interviewDate)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-lg border border-border p-3">
                  <div className="rounded-lg bg-primary-light p-2 text-primary">
                    <Clock size={17} />
                  </div>

                  <div>
                    <p className="text-[11px] text-text-muted">
                      Interview Time
                    </p>
                    <p className="mt-1 text-sm font-semibold text-text">
                      {formatTime(interview.interviewDate)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-lg border border-border p-3">
                  <div className="rounded-lg bg-primary-light p-2 text-primary">
                    <Clock size={17} />
                  </div>

                  <div>
                    <p className="text-[11px] text-text-muted">Duration</p>
                    <p className="mt-1 text-sm font-semibold text-text">
                      {interview.duration || 30} Minutes
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Interview Mode */}
            <div className="border-b border-border py-5">
              <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-text">
                <Video size={17} className="text-primary" />
                Interview Mode
              </h2>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex items-start gap-3 rounded-lg border border-border p-3">
                  <div className="rounded-lg bg-primary-light p-2 text-primary">
                    {isOnline ? <Video size={17} /> : <Building2 size={17} />}
                  </div>

                  <div>
                    <p className="text-[11px] text-text-muted">Mode</p>
                    <p className="mt-1 text-sm font-semibold text-text">
                      {interview.interviewMode || "N/A"}
                    </p>
                  </div>
                </div>

                <div className="flex min-w-0 items-start gap-3 rounded-lg border border-border p-3">
                  <div className="rounded-lg bg-primary-light p-2 text-primary">
                    <MapPin size={17} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[11px] text-text-muted">
                      {isOnline ? "Meeting Link" : "Interview Location"}
                    </p>

                    {isOnline && interview.meetingLink ? (
                      <a
                        href={interview.meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 block break-all text-sm font-semibold text-primary hover:underline"
                      >
                        {interview.meetingLink}
                      </a>
                    ) : (
                      <p className="mt-1 break-words text-sm font-semibold text-text">
                        {interview.location || "Not provided"}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {!isCancelled && isOnline && interview.meetingLink && (
                <a
                  href={interview.meetingLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover"
                >
                  <Video size={14} />
                  Join Interview
                  <ExternalLink size={13} />
                </a>
              )}

              {!isCancelled && !isOnline && interview.location && (
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(interview.location)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 rounded-lg border border-primary bg-primary-light px-4 py-2 text-xs font-semibold text-primary transition hover:bg-primary hover:text-white"
                >
                  <MapPin size={14} />
                  View Location
                  <ExternalLink size={13} />
                </a>
              )}
            </div>

            {/* Recruiter Details */}
            <div className="border-b border-border py-5">
              <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-text">
                <UserRound size={17} className="text-primary" />
                Recruiter Details
              </h2>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex items-start gap-3 rounded-lg border border-border p-3">
                  <div className="rounded-lg bg-primary-light p-2 text-primary">
                    <UserRound size={17} />
                  </div>

                  <div>
                    <p className="text-[11px] text-text-muted">
                      Recruiter Name
                    </p>
                    <p className="mt-1 text-sm font-semibold text-text">
                      {recruiter?.name || "N/A"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-lg border border-border p-3">
                  <div className="rounded-lg bg-primary-light p-2 text-primary">
                    <Mail size={17} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[11px] text-text-muted">
                      Recruiter Email
                    </p>
                    <p className="mt-1 break-all text-sm font-semibold text-text">
                      {recruiter?.email || "N/A"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Interview Notes */}
            <div className="pt-5">
              <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-text">
                <FileText size={17} className="text-primary" />
                Interview Notes
              </h2>

              <div className="rounded-lg border border-border bg-background p-3">
                <p className="whitespace-pre-line text-sm leading-6 text-text-muted">
                  {interview.notes || "No additional notes provided."}
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
