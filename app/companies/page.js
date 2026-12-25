"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import axiosInstance from "@/lib/axios";
import { toast } from "sonner";
import {
  MapPin,
  Building2,
  BriefcaseBusiness,
  ArrowRight,
  Globe,
  Search,
} from "lucide-react";

import LoadingSpinner from "@/components/common/LoadingSpinner";

export default function CompaniesPage() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const response = await axiosInstance.get("/companies");

        if (response.data.success) {
          setCompanies(response.data.companies || []);
        }
      } catch (error) {
        console.error("Fetch Companies Error:", error);
        toast.error("Failed to load companies.");
      } finally {
        setLoading(false);
      }
    };

    fetchCompanies();
  }, []);

  const filteredCompanies = companies.filter((company) => {
    const searchText = search.toLowerCase();

    return (
      company.companyName?.toLowerCase().includes(searchText) ||
      company.industry?.toLowerCase().includes(searchText) ||
      company.location?.toLowerCase().includes(searchText)
    );
  });

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <section className="min-h-screen bg-background px-3 py-8 sm:px-5 lg:px-8">
      <div className="mx-auto w-full">
        {/* Header */}
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Explore Employers
          </p>

          <h1 className="mt-1 text-2xl font-bold text-text sm:text-3xl">
            Discover Top Companies
          </h1>

          <p className="mt-2 text-sm text-text-muted">
            Explore companies and discover exciting career opportunities.
          </p>
        </div>

        {/* Search */}
        <div className="relative mb-6 max-w-md">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search companies, industry, location..."
            className="w-full rounded-lg border border-border bg-surface py-2.5 pl-10 pr-4 text-sm text-text outline-none focus:border-primary"
          />
        </div>

        {/* Companies */}
        {filteredCompanies.length > 0 ? (
          <>
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-semibold text-text">
                {filteredCompanies.length} Companies Found
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCompanies.map((company) => (
                <article
                  key={company._id}
                  className="rounded-xl border border-border bg-surface p-4 transition hover:border-primary/50 hover:shadow-md"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-background">
                      {company.logo ? (
                        <img
                          src={company.logo}
                          alt={company.companyName}
                          className="h-full w-full object-contain p-1"
                        />
                      ) : (
                        <Building2 size={25} className="text-primary" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h2 className="truncate text-base font-bold text-text">
                        {company.companyName}
                      </h2>

                      <p className="mt-1 text-xs text-text-muted">
                        {company.industry || "Industry not specified"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2 text-xs text-text-muted">
                    <div className="flex items-center gap-2">
                      <MapPin size={14} className="shrink-0 text-primary" />
                      <span className="truncate">
                        {company.location || "Location not specified"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <BriefcaseBusiness
                        size={14}
                        className="shrink-0 text-primary"
                      />
                      <span>{company.jobsCount || 0} Active Jobs</span>
                    </div>

                    {company.website && (
                      <div className="flex items-center gap-2">
                        <Globe size={14} className="shrink-0 text-primary" />
                        <span className="truncate">{company.website}</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 border-t border-border pt-3">
                    <Link
                      href={`/companies/${company._id}`}
                      className="flex items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover"
                    >
                      View Company
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </>
        ) : (
          <div className="rounded-xl border border-border bg-surface px-4 py-12 text-center">
            <Building2 size={36} className="mx-auto text-text-muted" />

            <h3 className="mt-3 text-base font-semibold text-text">
              No Companies Found
            </h3>

            <p className="mt-1 text-sm text-text-muted">
              {search
                ? "Try searching with another keyword."
                : "No companies are available right now."}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
