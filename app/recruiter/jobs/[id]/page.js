"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import RecruiterHeader from "@/components/layout/RecruiterHeader";
import axiosInstance from "@/lib/axios";
import { toast } from "sonner";

import Breadcrumb from "@/components/common/Breadcrumb";
import LoadingSpinner from "@/components/common/LoadingSpinner";

import {
  ArrowLeft,
  Pencil,
  MapPin,
  BriefcaseBusiness,
  Clock,
  CalendarDays,
  Users,
  IndianRupee,
} from "lucide-react";

export default function RecruiterJobDetailsPage() {
  const { id } = useParams();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const response = await axiosInstance.get(`/recruiter/jobs/${id}`);

        setJob(response.data.job);
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Failed to load job details.",
        );
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchJob();
  }, [id]);

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusClass = (status) => {
    const styles = {
      pending: "bg-amber-50 text-amber-700",
      approved: "bg-green-50 text-green-700",
      rejected: "bg-red-50 text-red-700",
      closed: "bg-slate-100 text-slate-700",
    };

    return styles[status] || "bg-slate-100 text-slate-700";
  };

  const formatSalary = () => {
    if (job.salaryMin == null && job.salaryMax == null) {
      return "Not disclosed";
    }

    if (job.salaryMin != null && job.salaryMax != null) {
      return `₹${job.salaryMin.toLocaleString("en-IN")} - ₹${job.salaryMax.toLocaleString("en-IN")}`;
    }

    return job.salaryMin != null
      ? `From ₹${job.salaryMin.toLocaleString("en-IN")}`
      : `Up to ₹${job.salaryMax.toLocaleString("en-IN")}`;
  };

  if (loading) {
    return (
      <>
        <RecruiterHeader />
        <LoadingSpinner message="Loading Job Details..." />
      </>
    );
  }

  if (!job) {
    return (
      <>
        <RecruiterHeader />
        <main className="min-h-screen bg-background px-4 py-12 text-center">
          <h2 className="font-bold text-text">Job Not Found</h2>
          <Link
            href="/recruiter/jobs"
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary"
          >
            <ArrowLeft size={16} />
            Back to Manage Jobs
          </Link>
        </main>
      </>
    );
  }

  const details = [
    {
      label: "Employment Type",
      value: job.employmentType,
      icon: BriefcaseBusiness,
    },
    {
      label: "Work Mode",
      value: job.workMode,
      icon: Clock,
    },
    {
      label: "Experience",
      value: job.experience,
      icon: Users,
    },
    {
      label: "Location",
      value: job.location,
      icon: MapPin,
    },
    {
      label: "Salary",
      value: formatSalary(),
      icon: IndianRupee,
    },
    {
      label: "Vacancies",
      value: job.vacancies,
      icon: Users,
    },
  ];

  return (
    <>
      <RecruiterHeader />

      <main className="min-h-screen bg-background">
        <section className="space-y-5 px-3 py-5 sm:px-6 lg:px-8">
          {/* Job Overview */}
          <div className="rounded-xl border border-border bg-surface p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-text-muted">
                  {job.company?.companyName || "Company"}
                </p>

                <h1 className="mt-2 text-xl font-bold text-text">
                  {job.title}
                </h1>

                <div className="mt-3 flex flex-wrap gap-3 text-xs text-text-muted">
                  <span className="flex items-center gap-1">
                    <MapPin size={14} />
                    {job.location}
                  </span>

                  <span className="flex items-center gap-1">
                    <CalendarDays size={14} />
                    Posted {formatDate(job.createdAt)}
                  </span>
                </div>
              </div>

              <span
                className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${getStatusClass(job.status)}`}
              >
                {job.status}
              </span>
            </div>
          </div>

          {/* Breadcrumb - Bottom */}
          <Breadcrumb
            items={[
              { label: "Recruiter", href: "/recruiter/dashboard" },
              { label: "Manage Jobs", href: "/recruiter/jobs" },
              { label: "Job Details" },
            ]}
          />

          {/* Job Information */}
          <div className="rounded-xl border border-border bg-surface p-5">
            <h2 className="mb-4 text-sm font-bold text-text">
              Job Information
            </h2>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {details.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.label}
                    className="flex items-start gap-3 rounded-lg border border-border p-3"
                  >
                    <div className="rounded-lg bg-primary-light p-2 text-primary">
                      <Icon size={17} />
                    </div>

                    <div>
                      <p className="text-[11px] text-text-muted">
                        {item.label}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-text">
                        {item.value}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-text-muted">Application Deadline</p>
                <p className="mt-1 text-sm font-semibold text-text">
                  {formatDate(job.applicationDeadline)}
                </p>
              </div>

              <div>
                <p className="text-xs text-text-muted">Job Category</p>
                <p className="mt-1 text-sm font-semibold text-text">
                  {job.category}
                </p>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="rounded-xl border border-border bg-surface p-5">
            <h2 className="mb-3 text-sm font-bold text-text">
              Job Description
            </h2>
            <p className="whitespace-pre-line text-sm leading-7 text-text-muted">
              {job.description || "No description provided."}
            </p>
          </div>

          {/* Responsibilities */}
          <div className="rounded-xl border border-border bg-surface p-5">
            <h2 className="mb-3 text-sm font-bold text-text">
              Responsibilities
            </h2>

            {job.responsibilities?.length ? (
              <ul className="list-inside list-disc space-y-2 text-sm text-text-muted">
                {job.responsibilities.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-text-muted">Not provided.</p>
            )}
          </div>

          {/* Requirements */}
          <div className="rounded-xl border border-border bg-surface p-5">
            <h2 className="mb-3 text-sm font-bold text-text">Requirements</h2>

            {job.requirements?.length ? (
              <ul className="list-inside list-disc space-y-2 text-sm text-text-muted">
                {job.requirements.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-text-muted">Not provided.</p>
            )}
          </div>

          {/* Skills */}
          <div className="rounded-xl border border-border bg-surface p-5">
            <h2 className="mb-3 text-sm font-bold text-text">
              Required Skills
            </h2>

            {job.skills?.length ? (
              <div className="flex flex-wrap gap-2">
                {job.skills.map((skill, index) => (
                  <span
                    key={index}
                    className="rounded-lg bg-primary-light px-3 py-1.5 text-xs font-medium text-primary"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-text-muted">Not provided.</p>
            )}
          </div>
        </section>
      </main>
    </>
  );
}
