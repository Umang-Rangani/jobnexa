import Breadcrumb from "@/components/common/Breadcrumb";
import FeatureList from "@/components/common/FeatureList";
import JobInfoCard from "@/components/common/JobInfoCard";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import SaveJobButton from "@/components/common/SaveJobButton";
import SkillTags from "@/components/common/SkillTags";
import ApplyJobButton from "@/components/common/ApplyJobButton";

import axiosInstance from "@/lib/axios";

import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

// Format Salary
function formatSalary(min, max) {
  if (min && max) {
    return `₹${(min / 100000).toFixed(1)} - ${(max / 100000).toFixed(1)} LPA`;
  }

  if (min) return `From ₹${(min / 100000).toFixed(1)} LPA`;
  if (max) return `Up to ₹${(max / 100000).toFixed(1)} LPA`;

  return "Not Disclosed";
}

// Format Posted Date
function getPostedDate(date) {
  const days = Math.floor(
    (Date.now() - new Date(date).getTime()) / (1000 * 60 * 60 * 24),
  );

  if (days <= 0) return "Today";
  if (days === 1) return "1 day ago";

  return `${days} days ago`;
}

export default function JobDetailsPage({ params }) {
  return (
    <Suspense fallback={<LoadingSpinner message="Loading job details..." />}>
      <JobDetailsContent params={params} />
    </Suspense>
  );
}

async function JobDetailsContent({ params }) {
  const { id } = await params;

  let jobData;

  try {
    // Fetch Job Details Using API
    const response = await axiosInstance.get(
      `${process.env.NEXT_PUBLIC_APP_URL}/api/jobs/${id}`,
    );

    jobData = response.data.job;
  } catch (error) {
    if (error.response?.status === 404 || error.response?.status === 400) {
      notFound();
    }

    console.error("Fetch Job Details Error:", error);

    throw error;
  }

  // Prepare Job Data
  const job = {
    id: jobData._id,
    company: jobData.company?.companyName || "Company",
    logo: jobData.company?.companyName?.charAt(0).toUpperCase() || "C",
    role: jobData.title,
    location: jobData.location,
    type: jobData.employmentType,
    workMode: jobData.workMode,
    experience: jobData.experience,
    salary: formatSalary(jobData.salaryMin, jobData.salaryMax),
    posted: getPostedDate(jobData.createdAt),
    applicants: jobData.applicantsCount,
    description: jobData.description,
    skills: jobData.skills || [],
    responsibilities: jobData.responsibilities || [],
    requirements: jobData.requirements || [],
  };

  return (
    <main className="min-h-screen bg-background px-3 py-5 sm:px-5 lg:px-8">
      <div className="mx-auto">
        {/* Breadcrumb */}
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Jobs", href: "/jobs" },
            { label: job.role },
          ]}
        />

        {/* Company Header */}
        <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-border bg-primary-light text-3xl font-bold text-primary">
              {job.logo}
            </div>
            

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold text-text sm:text-2xl">
                  {job.role}
                </h1>

                <span className="rounded-md bg-green-50 px-2 py-1 text-[11px] font-semibold text-green-700">
                  Active
                </span>
              </div>

              {/* <p className="mt-1 text-sm font-medium text-text-muted">
                {job.company}
              </p> */}

              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs text-text-muted">

                <span>🏢 {job.company}</span>
                <span>📍 {job.location}</span>
                <span>🕒 {job.posted}</span>
                <span>👥 {job.applicants} applicants</span>
              </div>
            </div>

     
          </div>
        </section>

        {/* Main Content */}
        <div className="mt-4 grid items-start gap-4 lg:grid-cols-[1fr_320px]">
          {/* Left Content */}
          <div className="space-y-4">
            {/* Job Overview */}
            <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
              <h2 className="text-base font-bold text-text">Job Overview</h2>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <JobInfoCard icon="💰" label="Salary" value={job.salary} />
                <JobInfoCard icon="💼" label="Job Type" value={job.type} />
                <JobInfoCard icon="📍" label="Work Mode" value={job.workMode} />

                <JobInfoCard
                  icon="🎯"
                  label="Experience"
                  value={job.experience}
                />
              </div>
            </section>

            {/* About Job */}
            <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
              <h2 className="text-base font-bold text-text">
                About This Position
              </h2>

              <p className="mt-3 text-sm leading-7 text-text-muted">
                {job.description}
              </p>

              <section className="mt-5">
                <FeatureList
                  title="Key Responsibilities"
                  items={job.responsibilities}
                  icon="✓"
                />
              </section>
            </section>

            {/* Skills */}
            <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
              <h2 className="text-base font-bold text-text">
                Skills & Requirements
              </h2>

              <div className="mt-3">
                <SkillTags skills={job.skills} />
              </div>
            </section>

            {/* Requirements */}
            <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
              <FeatureList
                title="Job Requirements"
                items={job.requirements}
                icon="✦"
              />
            </section>
          </div>

          {/* Right Apply Card */}
          <aside className="lg:sticky lg:top-20">
            <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
              <p className="text-xs font-medium text-text-muted">
                Expected Annual Salary
              </p>

              <h2 className="mt-1 text-2xl font-bold text-text">
                {job.salary}
              </h2>

              <p className="mt-1 text-xs text-text-muted">
                Salary as mentioned by employer
              </p>

              <div className="my-4 border-t border-border" />

              <div className="space-y-3 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-text-muted">Company</span>
                  <span className="font-semibold text-text">{job.company}</span>
                </div>

                <div className="flex justify-between gap-2">
                  <span className="text-text-muted">Experience</span>
                  <span className="font-semibold text-text">
                    {job.experience}
                  </span>
                </div>

                <div className="flex justify-between gap-2">
                  <span className="text-text-muted">Work Mode</span>
                  <span className="font-semibold text-text">
                    {job.workMode}
                  </span>
                </div>

                <div className="flex justify-between gap-2">
                  <span className="text-text-muted">Applicants</span>
                  <span className="font-semibold text-text">
                    {job.applicants}
                  </span>
                </div>
              </div>

              <ApplyJobButton jobId={job.id} />

              <div className="mt-2">
                  <SaveJobButton jobId={job.id} />
              </div>

              <p className="mt-3 text-center text-[11px] text-text-muted">
                Free to apply · Secure application
              </p>
            </div>

            <div className="mt-3 rounded-xl border border-border bg-surface p-4">
              <h3 className="text-sm font-bold text-text">Need Help?</h3>

              <p className="mt-1 text-xs leading-5 text-text-muted">
                Explore more opportunities and find the right career path.
              </p>

              <Link
                href="/jobs"
                className="mt-3 inline-block text-xs font-bold text-primary hover:text-primary-hover"
              >
                Explore More Jobs →
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
