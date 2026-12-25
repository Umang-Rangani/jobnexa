"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import axiosInstance from "@/lib/axios";

export default function FeaturedJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch Latest Featured Jobs
  useEffect(() => {
    const fetchFeaturedJobs = async () => {
      try {
        const response = await axiosInstance.get("/jobs", {
          params: {
            sort: "latest",
            page: 1,
            limit: 6,
          },
        });

        if (response.data.success) {
          setJobs(response.data.jobs);
        }
      } catch (error) {
        console.error("Fetch Featured Jobs Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedJobs();
  }, []);

  // Format Salary
  const formatSalary = (min, max) => {
    if (min && max) {
      return `₹${(min / 100000).toFixed(1)} - ${(max / 100000).toFixed(1)} LPA`;
    }

    if (min) return `From ₹${(min / 100000).toFixed(1)} LPA`;
    if (max) return `Up to ₹${(max / 100000).toFixed(1)} LPA`;

    return "Not Disclosed";
  };

  // Format Posted Date
  const getPostedDate = (date) => {
    const days = Math.floor(
      (Date.now() - new Date(date).getTime()) / (1000 * 60 * 60 * 24),
    );

    if (days <= 0) return "Today";
    if (days === 1) return "1 day ago";
    if (days < 7) return `${days} days ago`;

    const weeks = Math.floor(days / 7);

    return weeks === 1 ? "1 week ago" : `${weeks} weeks ago`;
  };

  return (
    <section className="bg-background px-3 py-6 sm:px-5 lg:px-8">
      <div className="mx-auto w-full">
        {/* Header */}
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">
              Latest Opportunities
            </p>

            <h2 className="mt-1 text-xl font-bold text-text sm:text-2xl">
              Featured Jobs
            </h2>
          </div>

          <Link
            href="/jobs"
            className="text-xs font-semibold text-primary hover:underline sm:text-sm"
          >
            View All →
          </Link>
        </div>

        {/* Loading Skeleton */}
        {loading ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse rounded-xl border border-border bg-surface p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 rounded-lg bg-border" />

                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-24 rounded bg-border" />
                    <div className="h-4 w-36 rounded bg-border" />
                  </div>
                </div>

                <div className="mt-5 flex gap-2">
                  <div className="h-6 w-20 rounded bg-border" />
                  <div className="h-6 w-20 rounded bg-border" />
                  <div className="h-6 w-20 rounded bg-border" />
                </div>

                <div className="mt-5 flex justify-between border-t border-border pt-3">
                  <div className="h-5 w-24 rounded bg-border" />
                  <div className="h-8 w-24 rounded bg-border" />
                </div>
              </div>
            ))}
          </div>
        ) : jobs.length > 0 ? (
          /* Job Grid */
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {jobs.map((job, index) => {
              const companyName = job.company?.companyName || "Company";

              const colors = [
                "bg-blue-100 text-blue-700",
                "bg-indigo-100 text-indigo-700",
                "bg-orange-100 text-orange-700",
                "bg-red-100 text-red-700",
                "bg-sky-100 text-sky-700",
                "bg-purple-100 text-purple-700",
              ];

              return (
                <article
                  key={job._id}
                  className="rounded-xl border border-border bg-surface p-4 transition hover:border-primary/40 hover:shadow-md"
                >
                  {/* Company */}
                  <div className="flex items-start gap-3">
                    {job.company?.logo ? (
                      <img
                        src={job.company.logo}
                        alt={companyName}
                        className="h-11 w-11 shrink-0 rounded-lg border border-border object-contain"
                      />
                    ) : (
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-lg font-bold ${
                          colors[index % colors.length]
                        }`}
                      >
                        {companyName.charAt(0).toUpperCase()}
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs text-text-muted">
                        {companyName}
                      </p>

                      <h3 className="mt-0.5 truncate text-sm font-bold text-text">
                        {job.title}
                      </h3>
                    </div>
                  </div>

                  {/* Job Details */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="rounded-md bg-background px-2 py-1 text-xs text-text-muted">
                      📍 {job.location}
                    </span>

                    <span className="rounded-md bg-background px-2 py-1 text-xs text-text-muted">
                      💼 {job.employmentType}
                    </span>

                    <span className="rounded-md bg-background px-2 py-1 text-xs text-text-muted">
                      🎓 {job.experience}
                    </span>
                  </div>

                  {/* Salary and Posted */}
                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-primary">
                        {formatSalary(job.salaryMin, job.salaryMax)}
                      </p>

                      <p className="mt-0.5 text-[11px] text-text-muted">
                        {getPostedDate(job.createdAt)}
                      </p>
                    </div>

                    <Link
                      href={`/jobs/${job._id}`}
                      className="shrink-0 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover"
                    >
                      View Details →
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-border bg-surface px-4 py-10 text-center">
            <p className="text-sm font-semibold text-text">
              No Featured Jobs Available
            </p>

            <p className="mt-1 text-xs text-text-muted">
              New opportunities will appear here soon.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
