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
  FileText,
} from "lucide-react";

import axiosInstance from "@/lib/axios";
import { toast } from "sonner";

import Breadcrumb from "@/components/common/Breadcrumb";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import CandidateHeader from "@/components/layout/CandidateHeader";

export default function CandidateApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState("all");

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const response = await axiosInstance.get("/candidate/applications");

        setApplications(response.data.applications || []);
        setUser(response.data.user || null);
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Failed to load applications.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, []);

  const filteredApplications =
    selectedStatus === "all"
      ? applications
      : applications.filter(
          (application) => application.status === selectedStatus,
        );

  const getStatusStyle = (status) => {
    const styles = {
      pending: "bg-amber-100 text-amber-700",
      reviewed: "bg-blue-100 text-blue-700",
      shortlisted: "bg-green-100 text-green-700",
      rejected: "bg-red-100 text-red-700",
    };

    return styles[status] || "bg-gray-100 text-gray-700";
  };

  const formatSalary = (job) => {
    if (!job.salaryMin && !job.salaryMax) return "Not disclosed";

    const format = (value) =>
      value ? `₹${value.toLocaleString("en-IN")}` : "";

    if (job.salaryMin && job.salaryMax) {
      return `${format(job.salaryMin)} - ${format(job.salaryMax)}`;
    }

    return format(job.salaryMin || job.salaryMax);
  };

  if (loading) {
    return (
      <>
        <CandidateHeader userName="Candidate" />
        <LoadingSpinner message="Loading applications..." />
      </>
    );
  }

  return (
    <>
      <CandidateHeader userName={user?.name || "Candidate"} />

      <main className="min-h-screen bg-background">
        <section className="w-full px-3 py-5 sm:px-6 lg:px-8">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-lg font-bold text-text">My Applications</h1>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {[
                { label: "Total", value: applications.length },
                {
                  label: "Pending",
                  value: applications.filter(
                    (item) => item.status === "pending",
                  ).length,
                },
                {
                  label: "Shortlisted",
                  value: applications.filter(
                    (item) => item.status === "shortlisted",
                  ).length,
                },
                {
                  label: "Rejected",
                  value: applications.filter(
                    (item) => item.status === "rejected",
                  ).length,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2"
                >
                  <span className="text-xs font-semibold text-text-muted">
                    {item.label}
                  </span>
                  <span className="text-sm font-bold text-text">
                    {item.value}
                  </span>
                </div>
              ))}

              <Link
                href="/jobs"
                className="inline-flex items-center rounded-lg border border-primary bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover"
              >
                Find More Jobs
              </Link>
            </div>
          </div>

          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Candidate", href: "/candidate/dashboard" },
              { label: "Applications" },
            ]}
          />

          <div className="mb-4 flex flex-wrap items-center gap-2">
            {["all", "pending", "reviewed", "shortlisted", "rejected"].map(
              (status) => (
                <button
                  key={status}
                  onClick={() => setSelectedStatus(status)}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold capitalize transition ${
                    selectedStatus === status
                      ? "bg-primary text-white"
                      : "border border-border bg-surface text-text-muted hover:bg-background"
                  }`}
                >
                  {status === "all" ? "All Applications" : status}
                </button>
              ),
            )}
          </div>

          {filteredApplications.length === 0 ? (
            <div className="rounded-xl border border-border bg-surface px-5 py-12 text-center">
              <BriefcaseBusiness
                size={38}
                className="mx-auto text-text-muted"
              />
              <h2 className="mt-3 text-sm font-bold text-text">
                No Applications Found
              </h2>
              <p className="mt-2 text-xs text-text-muted">
                {applications.length === 0
                  ? "You have not applied for any jobs yet."
                  : "No applications found for this status."}
              </p>

              {applications.length === 0 && (
                <Link
                  href="/jobs"
                  className="mt-4 inline-flex rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover"
                >
                  Explore Jobs
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredApplications.map((application) => {
                const job = application.job;

                if (!job) return null;

                const company = job.company;

                return (
                  <div
                    key={application._id}
                    className="rounded-xl border border-border bg-surface p-4 sm:p-5"
                  >
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                      <div className="flex min-w-0 gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border bg-background">
                          {company?.logo ? (
                            <img
                              src={company.logo}
                              alt={company.companyName || "Company"}
                              className="h-full w-full rounded-lg object-cover"
                            />
                          ) : (
                            <Building2 size={20} className="text-text-muted" />
                          )}
                        </div>

                        <div className="min-w-0">
                          <h2 className="break-words text-sm font-bold text-text">
                            {job.title}
                          </h2>
                          <p className="mt-1 text-xs text-text-muted">
                            {company?.companyName || "Company"}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`w-fit rounded-full px-3 py-1 text-[11px] font-semibold capitalize ${getStatusStyle(
                          application.status,
                        )}`}
                      >
                        {application.status}
                      </span>
                    </div>

                    <div className="my-4 grid grid-cols-1 gap-3 border-y border-border py-3 sm:grid-cols-2 lg:grid-cols-4">
                      <div className="flex items-center gap-2 text-xs text-text-muted">
                        <MapPin size={14} />
                        {job.location}
                      </div>

                      <div className="flex items-center gap-2 text-xs text-text-muted">
                        <BriefcaseBusiness size={14} />
                        {job.employmentType}
                      </div>

                      <div className="flex items-center gap-2 text-xs text-text-muted">
                        <Clock size={14} />
                        {job.workMode}
                      </div>

                      <div className="flex items-center gap-2 text-xs text-text-muted">
                        <CalendarDays size={14} />
                        Applied:{" "}
                        {new Date(application.createdAt).toLocaleDateString(
                          "en-IN",
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs font-semibold text-text">
                        {formatSalary(job)}
                      </p>

                      <div className="flex flex-wrap gap-2">
                        <Link
                          href={`/jobs/${job._id}`}
                          className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-text transition hover:bg-background"
                        >
                          <Eye size={14} />
                          View Job
                        </Link>

                        {application.resume && (
                          <a
                            href={`/api/candidate/applications/${application._id}/resume`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-text transition hover:bg-background"
                          >
                            <FileText size={14} />
                            View Resume
                          </a>
                        )}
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
