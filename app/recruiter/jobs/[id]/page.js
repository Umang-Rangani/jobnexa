"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import RecruiterHeader from "@/components/layout/RecruiterHeader";
import axiosInstance from "@/lib/axios";
import { toast } from "sonner";
import { useParams, useRouter } from "next/navigation";

import DeleteConfirmModal from "@/components/common/DeleteConfirmModal";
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
  Building2,
  FileText,
  ListChecks,
  GraduationCap,
  Trash2,
} from "lucide-react";

export default function RecruiterJobDetailsPage() {
  const { id } = useParams();
  const router = useRouter();

  const [selectedJob, setSelectedJob] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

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

  const handleDeleteClick = (job) => {
    setSelectedJob(job);
    setShowDeleteModal(true);
  };

  const handleDeleteJob = async () => {
    if (!selectedJob) return;

    try {
      setDeleting(true);

      const res = await axiosInstance.delete(
        `/recruiter/jobs/${selectedJob._id}`,
      );

      toast.success(res.data.message || "Job deleted successfully");

      router.push("/recruiter/jobs");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete job");
    } finally {
      setDeleting(false);
    }
  };

  const details = job
    ? [
        {
          label: "Employment Type",
          value: job.employmentType || "N/A",
          icon: BriefcaseBusiness,
        },
        {
          label: "Work Mode",
          value: job.workMode || "N/A",
          icon: Clock,
        },
        {
          label: "Experience",
          value: job.experience || "N/A",
          icon: Users,
        },
        {
          label: "Location",
          value: job.location || "N/A",
          icon: MapPin,
        },
        {
          label: "Salary",
          value: formatSalary(),
          icon: IndianRupee,
        },
        {
          label: "Vacancies",
          value: job.vacancies ?? "N/A",
          icon: Users,
        },
      ]
    : [];

  const SectionHeading = ({ icon: Icon, children }) => (
    <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-text">
      <Icon size={17} className="text-primary" />
      {children}
    </h2>
  );

  if (loading) {
    return (
      <>
        <RecruiterHeader />
        <main className="flex min-h-[70vh] items-center justify-center bg-background px-4">
          <LoadingSpinner message="Loading Job Details..." />
        </main>
      </>
    );
  }

  if (!job) {
    return (
      <>
        <RecruiterHeader />
        <main className="min-h-screen bg-background px-3 py-8 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl rounded-xl border border-border bg-surface p-8 text-center">
            <h2 className="font-bold text-text">Job Not Found</h2>
            <p className="mt-2 text-sm text-text-muted">
              The requested job could not be found.
            </p>
            <Link
              href="/recruiter/jobs"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover"
            >
              <ArrowLeft size={15} />
              Back to Manage Jobs
            </Link>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <RecruiterHeader />

      <main className="min-h-screen bg-background">
        <section className="w-full  px-3 py-5 sm:px-6 lg:px-8">
          {/* Page Heading */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-lg font-bold text-text mb-2">Job Details</h1>

            <div className="flex items-center gap-2">
              <Link
                href={`/recruiter/jobs/${id}/edit`}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover"
              >
                <Pencil size={14} />
                Edit Job
              </Link>

              <button
                onClick={() => handleDeleteClick(job)}
                disabled={deleting}
                className="inline-flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-500/20 disabled:opacity-50"
              >
                <Trash2 size={14} />
                Delete
              </button>
            </div>
          </div>

          {/* Breadcrumb */}
          <Breadcrumb
            items={[
              { label: "Recruiter", href: "/recruiter/dashboard" },
              { label: "Manage Jobs", href: "/recruiter/jobs" },
              { label: "Job Details" },
            ]}
          />

          {/* Main Job Details Card */}
          <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
            {/* Job Overview */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-xs font-medium text-text-muted">
                  <Building2 size={14} />
                  {job.company?.companyName || "Company"}
                </p>

                <h2 className="mt-2 text-lg font-bold text-text">
                  {job.title}
                </h2>

                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-text-muted">
                  <span className="flex items-center gap-1">
                    <MapPin size={14} />
                    {job.location || "N/A"}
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
                {job.status || "Unknown"}
              </span>
            </div>

            {/* Job Information */}
            <div className="py-5">
              <SectionHeading icon={BriefcaseBusiness}>
                Job Information
              </SectionHeading>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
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

                      <div className="min-w-0">
                        <p className="text-[11px] text-text-muted">
                          {item.label}
                        </p>
                        <p className="mt-1 break-words text-sm font-semibold text-text">
                          {item.value}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-text-muted">
                    Application Deadline
                  </p>
                  <p className="mt-1 text-sm font-semibold text-text">
                    {formatDate(job.applicationDeadline)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-text-muted">Job Category</p>
                  <p className="mt-1 text-sm font-semibold text-text">
                    {job.category || "N/A"}
                  </p>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="border-t border-border py-5">
              <SectionHeading icon={FileText}>Job Description</SectionHeading>

              <p className="whitespace-pre-line text-sm leading-7 text-text-muted">
                {job.description || "No description provided."}
              </p>
            </div>

            {/* Responsibilities */}
            <div className="border-t border-border py-5">
              <SectionHeading icon={ListChecks}>
                Responsibilities
              </SectionHeading>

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
            <div className="border-t border-border py-5">
              <SectionHeading icon={GraduationCap}>Requirements</SectionHeading>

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
            <div className="border-t border-border pt-5">
              <SectionHeading icon={GraduationCap}>
                Required Skills
              </SectionHeading>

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
          </div>
        </section>
      </main>

      <DeleteConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          if (deleting) return;

          setShowDeleteModal(false);
          setSelectedJob(null);
        }}
        onConfirm={handleDeleteJob}
        loading={deleting}
        title="Delete Job"
        message={`Are you sure you want to delete "${selectedJob?.title}"? This action cannot be undone.`}
      />
    </>
  );
}
