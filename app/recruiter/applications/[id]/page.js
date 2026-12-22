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

  useEffect(() => {
    if (id) fetchApplicationDetails();
  }, [id]);

  const fetchApplicationDetails = async () => {
    try {
      setLoading(true);

      const response = await axiosInstance.get(`/recruiter/applications/${id}`);

      setApplication(response.data.application);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to load application details.",
      );
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const statusStyles = {
    pending: "bg-yellow-100 text-yellow-700",
    reviewed: "bg-blue-100 text-blue-700",
    shortlisted: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
  };

  if (loading) {
    return <LoadingSpinner message="Loading application details..." />;
  }

  if (!application) {
    return (
      <div className="min-h-screen bg-background">
        <RecruiterHeader />

        <div className="mx-auto max-w-7xl px-4 py-10">
          <div className="rounded-xl border border-border bg-surface p-8 text-center">
            <FileText size={40} className="mx-auto mb-3 text-text-muted" />
            <h2 className="text-lg font-semibold text-text">
              Application Not Found
            </h2>
            <p className="mt-2 text-sm text-text-muted">
              Unable to find this application.
            </p>

            <Link
              href="/recruiter/applications"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover"
            >
              <ArrowLeft size={16} />
              Back to Applications
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const candidate = application.candidate;
  const job = application.job;
  const company = job?.company;

  return (
    <div className="min-h-screen bg-background">
      <RecruiterHeader />

      <main className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6">
        <Breadcrumb
          items={[
            { label: "Dashboard", href: "/recruiter/dashboard" },
            { label: "Applications", href: "/recruiter/applications" },
            { label: "Application Details" },
          ]}
        />

        {/* Page Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-text">Application Details</h1>
            <p className="mt-1 text-sm text-text-muted">
              View candidate information and submitted application.
            </p>
          </div>

          <button
            type="button"
            onClick={() => router.push("/recruiter/applications")}
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text hover:bg-background"
          >
            <ArrowLeft size={16} />
            Back
          </button>
        </div>

        {/* Candidate Information */}
        <section className="rounded-xl border border-border bg-surface p-5">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-text">
              Candidate Information
            </h2>

            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                statusStyles[application.status] || "bg-gray-100 text-gray-700"
              }`}
            >
              {application.status}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {candidate?.profileImage ? (
              <img
                src={candidate.profileImage}
                alt={candidate.name || "Candidate"}
                className="h-16 w-16 rounded-full border border-border object-cover"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-light text-primary">
                <User size={30} />
              </div>
            )}

            <div>
              <h3 className="text-lg font-bold text-text">
                {candidate?.name || "Candidate information unavailable"}
              </h3>

              <p className="mt-1 flex items-center gap-2 text-sm text-text-muted">
                <Mail size={15} />
                {candidate?.email || "N/A"}
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
            <div>
              <p className="text-xs text-text-muted">Application ID</p>
              <p className="mt-1 break-all text-sm font-medium text-text">
                {application._id}
              </p>
            </div>

            <div>
              <p className="text-xs text-text-muted">Applied Date</p>
              <p className="mt-1 flex items-center gap-2 text-sm font-medium text-text">
                <CalendarDays size={15} />
                {formatDate(application.createdAt)}
              </p>
            </div>
          </div>
        </section>

        {/* Applied Job Information */}
        <section className="rounded-xl border border-border bg-surface p-5">
          <h2 className="mb-4 text-base font-semibold text-text">
            Applied Job Information
          </h2>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <p className="text-xs text-text-muted">Job Title</p>
              <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-text">
                <BriefcaseBusiness size={16} className="text-primary" />
                {job?.title || "N/A"}
              </p>
            </div>

            <div>
              <p className="text-xs text-text-muted">Company</p>
              <p className="mt-1 text-sm font-medium text-text">
                {company?.companyName || "N/A"}
              </p>
            </div>

            <div>
              <p className="text-xs text-text-muted">Location</p>
              <p className="mt-1 flex items-center gap-2 text-sm font-medium text-text">
                <MapPin size={16} className="text-primary" />
                {job?.location || "N/A"}
              </p>
            </div>

            <div>
              <p className="text-xs text-text-muted">Employment Type</p>
              <p className="mt-1 text-sm font-medium text-text">
                {job?.employmentType || "N/A"}
              </p>
            </div>

            <div>
              <p className="text-xs text-text-muted">Work Mode</p>
              <p className="mt-1 text-sm font-medium text-text">
                {job?.workMode || "N/A"}
              </p>
            </div>
          </div>
        </section>

        {/* Cover Letter */}
        <section className="rounded-xl border border-border bg-surface p-5">
          <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-text">
            <FileText size={18} className="text-primary" />
            Cover Letter
          </h2>

          {application.coverLetter ? (
            <p className="whitespace-pre-wrap text-sm leading-7 text-text-muted">
              {application.coverLetter}
            </p>
          ) : (
            <p className="text-sm text-text-muted">
              Candidate has not submitted a cover letter.
            </p>
          )}
        </section>

        {/* Resume */}
        <section className="rounded-xl border border-border bg-surface p-5">
          <h2 className="mb-4 text-base font-semibold text-text">
            Candidate Resume
          </h2>

          {application.resume ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-background p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-primary-light p-3 text-primary">
                  <FileText size={24} />
                </div>

                <div>
                  <p className="text-sm font-semibold text-text">
                    Candidate Resume
                  </p>
                  <p className="text-xs text-text-muted">
                    View or download submitted resume
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <a
                  href={application.resume}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-text hover:bg-background"
                >
                  <ExternalLink size={15} />
                  View
                </a>

                <a
                  href={application.resume}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-white hover:bg-primary-hover"
                >
                  <Download size={15} />
                  Download
                </a>
              </div>
            </div>
          ) : (
            <p className="text-sm text-text-muted">
              No resume has been submitted.
            </p>
          )}
        </section>
      </main>
    </div>
  );
}
