"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import axiosInstance from "@/lib/axios";
import { MapPin, Building2, BriefcaseBusiness, ArrowRight } from "lucide-react";

export default function TopCompanies() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const response = await axiosInstance.get("/companies");

        if (response.data.success) {
          setCompanies(response.data.companies || []);
        }
      } catch (error) {
        console.error("Fetch Companies Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCompanies();
  }, []);

  return (
    <section className="bg-background px-3 py-6 sm:px-5 lg:px-8">
      <div className="mx-auto w-full">
        {/* Section Header */}
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">
              Trusted Employers
            </p>

            <h2 className="mt-1 text-xl font-bold text-text sm:text-2xl">
              Top Companies Hiring
            </h2>
          </div>

          <Link
            href="/jobs"
            className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline sm:text-sm"
          >
            View All <ArrowRight size={15} />
          </Link>
        </div>

        {/* Loading Skeleton */}
        {loading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse rounded-xl border border-border bg-surface p-3 sm:p-4"
              >
                <div className="flex items-center gap-2.5">
                  <div className="h-10 w-10 shrink-0 rounded-lg bg-background" />

                  <div className="min-w-0 flex-1">
                    <div className="h-3 w-20 rounded bg-background" />
                    <div className="mt-2 h-2.5 w-16 rounded bg-background" />
                  </div>
                </div>

                <div className="mt-4 border-t border-border pt-3">
                  <div className="h-3 w-24 rounded bg-background" />
                  <div className="mt-2 h-3 w-16 rounded bg-background" />
                </div>

                <div className="mt-3 h-8 rounded-lg bg-background" />
              </div>
            ))}
          </div>
        ) : companies.length > 0 ? (
          /* Company Grid */
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {companies.map((company) => (
              <article
                key={company._id}
                className="group rounded-xl border border-border bg-surface p-3 transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md sm:p-4"
              >
                {/* Company Info */}
                <div className="flex items-center gap-2.5">
                  {company.logo ? (
                    <img
                      src={company.logo}
                      alt={company.companyName}
                      className="h-10 w-10 shrink-0 rounded-lg border border-border bg-white object-contain p-1"
                    />
                  ) : (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-light text-lg font-bold text-primary">
                      {company.companyName?.charAt(0)?.toUpperCase() || "C"}
                    </div>
                  )}

                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-text group-hover:text-primary">
                      {company.companyName}
                    </h3>

                    <p className="truncate text-[11px] text-text-muted">
                      {company.industry}
                    </p>
                  </div>
                </div>

                {/* Company Details */}
                <div className="mt-3 border-t border-border pt-2.5">
                  <p className="flex items-center gap-1.5 truncate text-xs text-text-muted">
                    <MapPin size={13} className="shrink-0" />
                    <span className="truncate">{company.location}</span>
                  </p>

                  <p className="mt-1 flex items-center gap-1.5 text-xs font-bold text-primary">
                    <BriefcaseBusiness size={13} />
                    {company.jobsCount} Jobs
                  </p>
                </div>

                <Link
                  href={`/companies/${company._id}`}
                  className="mt-3 flex w-full items-center justify-center gap-1 rounded-lg border border-primary/30 py-2 text-xs font-semibold text-primary transition hover:bg-primary hover:text-white"
                >
                  View Company <ArrowRight size={13} />
                </Link>
              </article>
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="rounded-xl border border-border bg-surface px-4 py-10 text-center">
            <Building2 size={35} className="mx-auto text-text-muted" />

            <h3 className="mt-3 text-sm font-bold text-text">
              No Companies Available
            </h3>

            <p className="mt-1 text-xs text-text-muted">
              Companies will appear here when they have active approved jobs.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
