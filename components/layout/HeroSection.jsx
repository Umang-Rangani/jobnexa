"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import axiosInstance from "@/lib/axios";
import { toast } from "sonner";
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  Sparkles,
} from "lucide-react";
import Image from "next/image";

export default function HeroSection() {
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch Featured Jobs
  useEffect(() => {
    const fetchFeaturedJobs = async () => {
      try {
        const response = await axiosInstance.get("/jobs");

        if (response.data.success) {
          setFeaturedJobs(response.data.jobs.slice(0, 3));
        }
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Failed to load featured jobs.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedJobs();
  }, []);

  return (
    <section className="bg-background">
      <div className="mx-auto w-full px-3 py-5 sm:px-5 lg:px-8 lg:py-7">
        <div className="grid items-center gap-6 lg:grid-cols-2 lg:gap-8">
          {/* Left Content */}
          <div className="max-w-xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary-light px-3 py-1.5 text-xs font-semibold text-primary">
              <Sparkles size={14} />
              Your Career, Your Future
            </div>

            <h1 className="text-3xl font-bold leading-tight tracking-tight text-text sm:text-4xl lg:text-5xl">
              Find Your Dream Job.
              <span className="mt-1 block text-primary">
                Build Your Future.
              </span>
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-6 text-text-muted sm:text-base">
              Discover exciting career opportunities, connect with top
              companies, and take the next step toward your professional
              success.
            </p>

            {/* <div className="mt-6">
              <Link
                href="/jobs"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover"
              >
                Explore Jobs
                <ArrowRight size={17} />
              </Link>
            </div> */}

            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-text-muted sm:text-sm">
              <div className="flex items-center gap-2">
                <BriefcaseBusiness size={16} className="text-primary" />
                Find opportunities
              </div>

              <div className="flex items-center gap-2">
                <Building2 size={16} className="text-primary" />
                Top companies
              </div>

              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-primary" />
                Grow your career
              </div>
            </div>
          </div>
          {/* Right Content */}
          <div className="min-h-[390px] rounded-xl border border-border bg-surface p-3 shadow-sm sm:min-h-[390px] sm:p-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-primary">
                  Top Opportunities
                </p>

                <h2 className="text-lg font-bold text-text">Featured Jobs</h2>
              </div>

              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-light text-lg">
                💼
              </span>
            </div>

            <div className="min-h-79 space-y-2">
              {loading ? (
                // Featured Jobs Shimmer Skeleton
                Array.from({ length: 3 }).map((_, index) => (
                  <div
                    key={index}
                    className="flex h-26 items-center gap-3 rounded-lg border border-border bg-background p-3"
                  >
                    {/* Logo Skeleton */}
                    <div className="h-10 w-10 shrink-0 animate-pulse rounded-lg bg-border" />

                    {/* Job Details Skeleton */}
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="h-3.5 w-3/5 animate-pulse rounded bg-border" />

                      <div className="h-2.5 w-4/5 animate-pulse rounded bg-border" />

                      <div className="flex items-center gap-2">
                        <div className="h-3 w-24 animate-pulse rounded bg-border" />

                        <div className="h-4 w-14 animate-pulse rounded bg-border" />
                      </div>
                    </div>

                    {/* Arrow Skeleton */}
                    <div className="h-4 w-4 shrink-0 animate-pulse rounded bg-border" />
                  </div>
                ))
              ) : featuredJobs.length > 0 ? (
                featuredJobs.map((job) => (
                  <Link
                    href={`/jobs/${job._id}`}
                    key={job._id}
                    className="flex h-26 items-center gap-3 rounded-lg border border-border bg-background p-3 transition hover:border-primary/40 hover:shadow-sm"
                  >
                    {/* Company Logo */}
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-primary-light text-base font-bold text-primary">
                      {job.company?.logo ? (
                        <Image
                          src={job.company.logo}
                          alt={job.company.companyName || "Company"}
                          width={40}
                          height={40}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        job.company?.companyName?.charAt(0)?.toUpperCase() ||
                        "C"
                      )}
                    </div>

                    {/* Job Information */}
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-bold text-text">
                        {job.title}
                      </h3>

                      <p className="mt-0.5 truncate text-xs text-text-muted">
                        {job.company?.companyName || "Company"} · {job.location}
                      </p>

                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-primary">
                          {job.salaryMin && job.salaryMax
                            ? `₹${(job.salaryMin / 100000).toFixed(1)} - ${(
                                job.salaryMax / 100000
                              ).toFixed(1)} LPA`
                            : job.salaryMin
                              ? `From ₹${(job.salaryMin / 100000).toFixed(
                                  1,
                                )} LPA`
                              : job.salaryMax
                                ? `Up to ₹${(job.salaryMax / 100000).toFixed(
                                    1,
                                  )} LPA`
                                : "Not Disclosed"}
                        </span>

                        <span className="rounded bg-primary-light px-1.5 py-0.5 text-[10px] font-medium text-primary">
                          {job.employmentType}
                        </span>
                      </div>
                    </div>

                    <span className="text-base text-text-muted">→</span>
                  </Link>
                ))
              ) : (
                <p className="py-8 text-center text-sm text-text-muted">
                  No featured jobs available.
                </p>
              )}
            </div>

            {/* Bottom CTA */}
            <Link
              href="/jobs"
              className="mt-3 flex items-center justify-between rounded-lg bg-primary px-4 py-3 text-white transition hover:bg-primary-hover"
            >
              <div>
                <p className="text-[11px] text-white/80">
                  Ready for your next step?
                </p>

                <p className="text-sm font-bold">Explore New Opportunities</p>
              </div>

              <span className="text-2xl">🚀</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
