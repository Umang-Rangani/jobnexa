"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Clock,
  MapPin,
  Video,
  Building2,
  BriefcaseBusiness,
  ExternalLink,
  Eye,
} from "lucide-react";

import axiosInstance from "@/lib/axios";
import { toast } from "sonner";

import Breadcrumb from "@/components/common/Breadcrumb";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import CandidateHeader from "@/components/layout/CandidateHeader";
import Image from "next/image";

export default function CandidateInterviewsPage() {
  const [interviews, setInterviews] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState("all");

  // Fetch Interviews
  useEffect(() => {
    const fetchInterviews = async () => {
      try {
        const response = await axiosInstance.get("/candidate/interviews");

        setInterviews(response.data.interviews || []);
        setUser(response.data.user || null);
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Failed to load interviews.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchInterviews();
  }, []);

  // Format Date
  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  // Format Time
  const formatTime = (date) =>
    new Date(date).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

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

  // Status Filters
  const statusOptions = [
    { label: "All", value: "all" },
    { label: "Scheduled", value: "scheduled" },
    { label: "Completed", value: "completed" },
    { label: "Cancelled", value: "cancelled" },
    { label: "Rescheduled", value: "rescheduled" },
  ];

  const filteredInterviews =
    selectedStatus === "all"
      ? interviews
      : interviews.filter((item) => item.status === selectedStatus);

  // Statistics
  const scheduledCount = interviews.filter(
    (item) => item.status === "scheduled",
  ).length;

  const completedCount = interviews.filter(
    (item) => item.status === "completed",
  ).length;

  const cancelledCount = interviews.filter(
    (item) => item.status === "cancelled",
  ).length;

  if (loading) {
    return (
      <>
        <CandidateHeader userName="Candidate" />
        <LoadingSpinner message="Loading interviews..." />
      </>
    );
  }

  return (
    <>
      <CandidateHeader userName={user?.name || "Candidate"} />

      <main className="min-h-screen bg-background">
        <section className="w-full px-3 py-5 sm:px-6 lg:px-8">
          {/* Heading & Stats */}
          <div className=" flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-lg font-bold text-text">My Interviews</h1>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center justify-center gap-2 rounded-lg border border-border bg-surface px-3 py-2">
                <p className="text-[11px] text-text-muted">Total Interviews</p>
                <p className="text-lg font-bold text-text">
                  {interviews.length}
                </p>
              </div>

              <div className="flex items-center justify-center gap-2 rounded-lg border border-border bg-surface px-3 py-2">
                <p className="text-[11px] text-text-muted">Scheduled</p>
                <p className="text-lg font-bold text-text">{scheduledCount}</p>
              </div>

              <div className="flex items-center justify-center gap-2 rounded-lg border border-border bg-surface px-3 py-2">
                <p className="text-[11px] text-text-muted">Completed</p>
                <p className="text-lg font-bold text-text">{completedCount}</p>
              </div>

              <div className="flex items-center justify-center gap-2 rounded-lg border border-border bg-surface px-3 py-2">
                <p className="text-[11px] text-text-muted">Cancelled</p>
                <p className="text-lg font-bold text-text">{cancelledCount}</p>
              </div>
            </div>
          </div>

          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Candidate", href: "/candidate/dashboard" },
              { label: "Interviews" },
            ]}
          />

          {/* Status Filters */}
          <div className="my-3 flex flex-wrap gap-2">
            {statusOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setSelectedStatus(option.value)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                  selectedStatus === option.value
                    ? "border-primary bg-primary text-white"
                    : "border-border bg-surface text-text hover:border-primary hover:text-primary"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          {/* Empty State */}
          {filteredInterviews.length === 0 ? (
            <div className="rounded-xl border border-border bg-surface px-5 py-12 text-center">
              <CalendarDays size={38} className="mx-auto text-text-muted" />

              <h2 className="mt-3 text-sm font-bold text-text">
                No Interviews Found
              </h2>

              <p className="mt-2 text-xs text-text-muted">
                {interviews.length === 0
                  ? "You don't have any interviews scheduled yet."
                  : "No interviews found in this category."}
              </p>

              <Link
                href="/candidate/applications"
                className="mt-4 inline-flex rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover"
              >
                View My Applications
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredInterviews.map((item) => {
                const job = item.job;
                const company = job?.company;

                if (!job) return null;

                return (
                  <div
                    key={item._id}
                    className="rounded-lg border border-border bg-surface p-3"
                  >
                    {/* Interview Header */}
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
                          <h2 className="wrap-break-words text-sm font-bold text-text">
                            {item.title}
                          </h2>
                          <p className="mt-0.5 text-xs text-text-muted">
                            {company?.companyName || "Company"}
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-5">
                        <div className="flex items-center gap-1.5 text-xs text-text-muted">
                          {item.interviewMode === "Online" ? (
                            <Video size={13} className="shrink-0" />
                          ) : (
                            <MapPin size={13} className="shrink-0" />
                          )}
                          <span>{item.interviewMode}</span>
                        </div>

                        <span
                          className={`rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ${getStatusStyle(item.status)}`}
                        >
                          {item.status}
                        </span>
                      </div>
                    </div>

                    {/* Job Information */}
                    <div className="my-2.5 flex justify-between items-center gap-y-2 border-y border-border py-2.5 ">
                      {/* Recruiter & Notes */}
                      {(item.recruiter?.name || item.notes) && (
                        <div className="">
                          {item.recruiter?.name && (
                            <p className="text-xs text-text-muted">
                              Recruiter:{" "}
                              <span className="font-semibold text-text">
                                {item.recruiter.name}
                              </span>
                            </p>
                          )}
                        </div>
                      )}
                      <div className="flex items-center gap-1.5 text-xs text-text-muted">
                        <BriefcaseBusiness size={13} className="shrink-0" />
                        <span>{job.title}</span>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs text-text-muted">
                        <MapPin size={13} className="shrink-0" />
                        <span>{job.location || "Not specified"}</span>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs text-text-muted">
                        <Clock size={13} className="shrink-0" />
                        <span>{item.duration || 30} Minutes</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-text">
                          <CalendarDays size={14} className="text-text-muted" />
                          {formatDate(item.interviewDate)}
                        </p>

                        <p className="flex items-center gap-1.5 text-xs font-semibold text-text">
                          <Clock size={14} className="text-text-muted" />
                          {formatTime(item.interviewDate)}
                        </p>
                      </div>
                    </div>

                    {/* Interview Date & Time */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      {/* Recruiter Notes */}
                      {item.notes && (
                        <div className="min-w-0 flex-1">
                          <p className="mt-1 text-xs text-text-muted">
                            Notes: {item.notes}
                          </p>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2">
                        {/* Join Interview */}
                        {item.status === "scheduled" && (
                          <>
                            {item.interviewMode === "Online" &&
                              item.meetingLink && (
                                <a
                                  href={item.meetingLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-primary-hover"
                                >
                                  <Video size={13} />
                                  Join Interview
                                  <ExternalLink size={12} />
                                </a>
                              )}

                            {item.interviewMode === "Offline" &&
                              item.location && (
                                <span className="flex items-center gap-1.5 text-xs text-text-muted">
                                  <MapPin size={13} />
                                  {item.location}
                                </span>
                              )}
                          </>
                        )}

                        {/* View Details */}
                        <Link
                          href={`/candidate/interviews/${item._id}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-primary bg-primary-light px-3 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary hover:text-white"
                        >
                          <Eye size={13} />
                          View Details
                        </Link>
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
