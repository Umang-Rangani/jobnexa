"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import axiosInstance from "@/lib/axios";
import { toast } from "sonner";

import {
  MapPin,
  Building2,
  BriefcaseBusiness,
  Globe,
  CalendarDays,
  Users,
  Clock,
  ArrowRight,
  Wallet,
  Laptop,
} from "lucide-react";

import Breadcrumb from "@/components/common/Breadcrumb";
import LoadingSpinner from "@/components/common/LoadingSpinner";

export default function CompanyDetailsPage() {
  const { id } = useParams();

  const [company, setCompany] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    const fetchCompanyDetails = async () => {
      try {
        setLoading(true);

        const response = await axiosInstance.get(`/companies/${id}`);

        if (response.data.success) {
          setCompany(response.data.company);
          setJobs(response.data.jobs || []);
        }
      } catch (error) {
        console.error("Company Details Error:", error);

        toast.error(
          error.response?.data?.message || "Failed to load company details.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCompanyDetails();
  }, [id]);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!company) {
    return (
      <section className="flex min-h-[70vh] items-center justify-center bg-background px-4">
        <div className="text-center">
          <Building2 size={45} className="mx-auto text-text-muted" />

          <h2 className="mt-3 text-xl font-bold text-text">
            Company Not Found
          </h2>

          <p className="mt-2 text-sm text-text-muted">
            This company may not exist or has been removed.
          </p>

          <Link
            href="/companies"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            Explore Companies
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-background px-3 py-6 sm:px-5 lg:px-8">
      <div className="mx-auto w-full">
        {/* Breadcrumb */}
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Companies", href: "/companies" },
            { label: company.companyName },
          ]}
        />

        {/* Company Profile */}
        <div className="mt-5 rounded-xl border border-border bg-surface p-4 sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            {/* Logo */}
            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-background">
              {company.logo ? (
                <img
                  src={company.logo}
                  alt={company.companyName}
                  className="h-full w-full object-contain p-2"
                />
              ) : (
                <Building2 size={35} className="text-primary" />
              )}
            </div>

            {/* Company Info */}
            <div className="min-w-0 flex-1">
              <h1 className="text-xl font-bold text-text sm:text-2xl">
                {company.companyName}
              </h1>

              <p className="mt-1 text-sm text-text-muted">{company.industry}</p>

              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3 text-xs text-text-muted">
                <div className="flex items-center gap-2">
                  <MapPin size={15} className="text-primary" />
                  {company.location}
                </div>

                <div className="flex items-center gap-2">
                  <Users size={15} className="text-primary" />
                  {company.companySize} Employees
                </div>

                {company.foundedYear && (
                  <div className="flex items-center gap-2">
                    <CalendarDays size={15} className="text-primary" />
                    Founded {company.foundedYear}
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <BriefcaseBusiness size={15} className="text-primary" />
                  {company.jobsCount} Active Jobs
                </div>
              </div>

              {company.website && (
                <a
                  href={company.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
                >
                  <Globe size={15} />
                  Visit Company Website
                </a>
              )}
            </div>
          </div>

          {/* Description */}
          {company.description && (
            <div className="mt-6 border-t border-border pt-5">
              <h2 className="text-base font-bold text-text">About Company</h2>

              <p className="mt-2 whitespace-pre-line text-sm leading-7 text-text-muted">
                {company.description}
              </p>
            </div>
          )}
        </div>

        {/* Company Jobs */}
        <div className="mt-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-text">
                Jobs at {company.companyName}
              </h2>

              <p className="mt-1 text-xs text-text-muted">
                Explore current job opportunities at this company.
              </p>
            </div>

            <span className="rounded-lg bg-primary-light px-3 py-1.5 text-xs font-semibold text-primary">
              {jobs.length} Jobs Available
            </span>
          </div>

          {jobs.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {jobs.map((job) => (
                <article
                  key={job._id}
                  className="rounded-xl border border-border bg-surface p-4 transition hover:border-primary/50 hover:shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-text">
                        {job.title}
                      </h3>

                      <p className="mt-1 text-xs text-text-muted">
                        {job.category}
                      </p>
                    </div>

                    <span className="shrink-0 rounded-md bg-primary-light px-2 py-1 text-[10px] font-semibold text-primary">
                      {job.employmentType}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-x-4 gap-y-3 text-xs text-text-muted">
                    <div className="flex items-center gap-1.5">
                      <MapPin size={14} className="text-primary" />
                      {job.location}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Laptop size={14} className="text-primary" />
                      {job.workMode}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Clock size={14} className="text-primary" />
                      {job.experience}
                    </div>

                    {job.salaryMin && job.salaryMax && (
                      <div className="flex items-center gap-1.5">
                        <Wallet size={14} className="text-primary" />₹
                        {job.salaryMin.toLocaleString("en-IN")} - ₹
                        {job.salaryMax.toLocaleString("en-IN")}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 border-t border-border pt-3">
                    <Link
                      href={`/jobs/${job._id}`}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
                    >
                      View Job Details
                      <ArrowRight size={15} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-surface px-4 py-10 text-center">
              <BriefcaseBusiness
                size={35}
                className="mx-auto text-text-muted"
              />

              <h3 className="mt-3 text-base font-semibold text-text">
                No Active Jobs
              </h3>

              <p className="mt-1 text-sm text-text-muted">
                This company currently has no active job openings.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
