"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import axiosInstance from "@/lib/axios";
import { toast } from "sonner";

import LoadingSpinner from "@/components/common/LoadingSpinner";
import Breadcrumb from "@/components/common/Breadcrumb";

export default function JobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedTypes, setSelectedTypes] = useState([]);
  const [selectedExperiences, setSelectedExperiences] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedWorkModes, setSelectedWorkModes] = useState([]);
  const [locationSearch, setLocationSearch] = useState("");

  const [appliedSearch, setAppliedSearch] = useState({
    keyword: "",
    location: "",
  });

  const [sortBy, setSortBy] = useState("latest");
  const [currentPage, setCurrentPage] = useState(1);

  const jobsPerPage = 4;

  // Format Salary
  const formatSalary = (min, max) => {
    if (min && max) {
      return `₹${(min / 100000).toFixed(1)} - ${(max / 100000).toFixed(1)} LPA`;
    }

    if (min) {
      return `From ₹${(min / 100000).toFixed(1)} LPA`;
    }

    if (max) {
      return `Up to ₹${(max / 100000).toFixed(1)} LPA`;
    }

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

  // Fetch Jobs From API
  const fetchJobs = async () => {
    try {
      setLoading(true);

      const response = await axiosInstance.get("/jobs");

      if (response.data.success) {
        const formattedJobs = response.data.jobs.map((job) => ({
          id: job._id,
          company: job.company?.companyName || "Company",
          logo: job.company?.companyName?.charAt(0).toUpperCase() || "C",
          role: job.title,
          location: job.location,
          type: job.employmentType,
          workMode: job.workMode,
          experience: job.experience,
          salary: formatSalary(job.salaryMin, job.salaryMax),
          salaryMin: job.salaryMin ?? 0,
          salaryMax: job.salaryMax ?? 0,
          createdAt: job.createdAt,
          posted: getPostedDate(job.createdAt),
          color: "bg-primary-light text-primary",
        }));

        setJobs(formattedJobs);
      }
    } catch (error) {
      console.error("Fetch Jobs Error:", error);

      toast.error(error.response?.data?.message || "Failed to fetch jobs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  // Filter Jobs
  const filteredJobs = jobs.filter((job) => {
    const keyword = appliedSearch.keyword.toLowerCase();
    const location = appliedSearch.location.toLowerCase();

    const matchesType =
      selectedTypes.length === 0 || selectedTypes.includes(job.type);

    const matchesSearch =
      job.role.toLowerCase().includes(keyword) ||
      job.company.toLowerCase().includes(keyword);

    const matchesExperience =
      selectedExperiences.length === 0 ||
      selectedExperiences.includes(job.experience);

    const matchesWorkMode =
      selectedWorkModes.length === 0 ||
      selectedWorkModes.includes(job.workMode);

    const matchesLocation = job.location.toLowerCase().includes(location);

    return (
      matchesType &&
      matchesSearch &&
      matchesExperience &&
      matchesWorkMode &&
      matchesLocation
    );
  });

  // Sort Jobs
  const sortedJobs = [...filteredJobs].sort((a, b) => {
    if (sortBy === "latest") {
      return new Date(b.createdAt) - new Date(a.createdAt);
    }

    if (sortBy === "oldest") {
      return new Date(a.createdAt) - new Date(b.createdAt);
    }

    if (sortBy === "high-low") {
      return b.salaryMax - a.salaryMax;
    }

    if (sortBy === "low-high") {
      return a.salaryMin - b.salaryMin;
    }

    return 0;
  });

  // Pagination
  const totalPages = Math.ceil(sortedJobs.length / jobsPerPage);

  const startIndex = (currentPage - 1) * jobsPerPage;

  const currentJobs = sortedJobs.slice(startIndex, startIndex + jobsPerPage);

  // Reset Page When Filters Change
  useEffect(() => {
    setCurrentPage(1);
  }, [
    selectedTypes,
    selectedExperiences,
    selectedWorkModes,
    appliedSearch,
    sortBy,
  ]);

  // Clear All Filters
  const clearFilters = () => {
    setSelectedTypes([]);
    setSelectedWorkModes([]);
    setSelectedExperiences([]);
    setSearchTerm("");
    setLocationSearch("");
    setAppliedSearch({
      keyword: "",
      location: "",
    });
    setSortBy("latest");
    setCurrentPage(1);
  };

  // Loading UI
  if (loading) {
    return <LoadingSpinner message="Loading available jobs..." />;
  }

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <section className="border-b border-border bg-surface px-3 py-3 sm:px-5 lg:px-8">
        
        <div className="mx-auto flex flex-wrap items-center gap-3 xl:flex-nowrap">
          <div className="shrink-0">
            <h1 className="text-base font-bold text-text">Find Jobs</h1>
            <p className="text-[10px] text-text-muted">Explore Opportunities</p>
          </div>

          {/* Search */}
          <div className="flex min-w-0 flex-1 flex-wrap gap-2 sm:flex-nowrap">
            <input
              type="text"
              placeholder="Job title or skills"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  setAppliedSearch((prev) => ({
                    ...prev,
                    keyword: searchTerm,
                  }));
                }
              }}
              className="min-w-0 flex-1 rounded-md border border-border bg-background px-3 py-2 text-xs text-text outline-none focus:border-primary"
            />

            <input
              type="text"
              placeholder="Location"
              value={locationSearch}
              onChange={(e) => setLocationSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  setAppliedSearch((prev) => ({
                    ...prev,
                    location: locationSearch,
                  }));
                }
              }}
              className="min-w-0 flex-1 rounded-md border border-border bg-background px-3 py-2 text-xs text-text outline-none focus:border-primary"
            />

            <button
              type="button"
              onClick={() =>
                setAppliedSearch({
                  keyword: searchTerm,
                  location: locationSearch,
                })
              }
              className="shrink-0 rounded-md bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover"
            >
              Search
            </button>
          </div>

          {/* Results Count */}
          <div className="shrink-0">
            <p className="text-xs font-semibold text-text">
              {sortedJobs.length} Jobs Found
            </p>
          </div>

          {/* Sorting */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="shrink-0 rounded-md border border-border bg-surface px-2 py-2 text-[11px] text-text outline-none focus:border-primary"
          >
            <option value="latest">Latest</option>
            <option value="oldest">Oldest</option>
            <option value="high-low">Salary: High-Low</option>
            <option value="low-high">Salary: Low-High</option>
          </select>
        </div>
      </section>

      {/* Jobs Content */}
      <section className="px-3 py-4 sm:px-5 lg:px-8">
        <div className="mx-auto grid w-full items-start gap-5 lg:grid-cols-[240px_minmax(0,1fr)]">
          {/* Sidebar Filters */}
          <aside className="sticky top-20 self-start rounded-xl border border-border bg-surface p-4">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-bold text-text">Filters</h2>

              <button
                onClick={clearFilters}
                className="text-xs font-semibold text-primary"
              >
                Clear All
              </button>
            </div>

            {/* Job Type */}
            <div className="border-t border-border pt-4">
              <h3 className="mb-3 text-xs font-bold text-text">Job Type</h3>

              {["Full Time", "Part Time", "Internship", "Contract"].map(
                (type) => (
                  <label
                    key={type}
                    className="mb-2 flex items-center gap-2 text-xs text-text-muted"
                  >
                    <input
                      type="checkbox"
                      className="accent-primary"
                      checked={selectedTypes.includes(type)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedTypes((prev) => [...prev, type]);
                        } else {
                          setSelectedTypes((prev) =>
                            prev.filter((item) => item !== type),
                          );
                        }
                      }}
                    />
                    {type}
                  </label>
                ),
              )}
            </div>

            {/* Experience */}
            <div className="mt-4 border-t border-border pt-4">
              <h3 className="mb-3 text-xs font-bold text-text">Experience</h3>

              {["Fresher", "0-2 Years", "2-5 Years", "5+ Years"].map(
                (experience) => (
                  <label
                    key={experience}
                    className="mb-2 flex items-center gap-2 text-xs text-text-muted"
                  >
                    <input
                      type="checkbox"
                      className="accent-primary"
                      checked={selectedExperiences.includes(experience)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedExperiences((prev) => [
                            ...prev,
                            experience,
                          ]);
                        } else {
                          setSelectedExperiences((prev) =>
                            prev.filter((item) => item !== experience),
                          );
                        }
                      }}
                    />
                    {experience}
                  </label>
                ),
              )}
            </div>

            {/* Work Mode */}
            <div className="mt-4 border-t border-border pt-4">
              <h3 className="mb-3 text-xs font-bold text-text">Work Mode</h3>

              {["On-site", "Hybrid", "Remote"].map((mode) => (
                <label
                  key={mode}
                  className="mb-2 flex items-center gap-2 text-xs text-text-muted"
                >
                  <input
                    type="checkbox"
                    className="accent-primary"
                    checked={selectedWorkModes.includes(mode)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedWorkModes((prev) => [...prev, mode]);
                      } else {
                        setSelectedWorkModes((prev) =>
                          prev.filter((item) => item !== mode),
                        );
                      }
                    }}
                  />
                  {mode}
                </label>
              ))}
            </div>
          </aside>

          {/* Job Listings */}
          <div className="min-w-0">
            <div className="space-y-3">
              {currentJobs.length > 0 ? (
                currentJobs.map((job) => (
                  <article
                    key={job.id}
                    className="rounded-xl border border-border bg-surface p-4 transition hover:border-primary/40 hover:shadow-sm"
                  >
                    <div className="flex items-start gap-3">
                      {/* Company Logo */}
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-lg font-bold ${job.color}`}
                      >
                        {job.logo}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-bold text-text">
                              {job.role}
                            </h3>

                            <p className="mt-1 text-xs text-text-muted">
                              {job.company} · {job.location}
                            </p>
                          </div>

                          <span className="text-[11px] text-text-muted">
                            {job.posted}
                          </span>
                        </div>

                        {/* Job Tags */}
                        <div className="mt-3 flex flex-wrap gap-2">
                          {[job.type, job.workMode, job.experience].map(
                            (item) => (
                              <span
                                key={item}
                                className="rounded-md bg-primary-light px-2 py-1 text-[10px] font-medium text-primary"
                              >
                                {item}
                              </span>
                            ),
                          )}
                        </div>

                        {/* Salary and Details */}
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                          <span className="text-xs font-bold text-primary">
                            {job.salary}
                          </span>

                          <Link
                            href={`/jobs/${job.id}`}
                            className="rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover"
                          >
                            View Details →
                          </Link>
                        </div>
                      </div>
                    </div>
                  </article>
                ))
              ) : (
                <div className="rounded-xl border border-border bg-surface px-4 py-12 text-center">
                  <div className="text-4xl">🔍</div>

                  <h3 className="mt-3 text-base font-bold text-text">
                    No Jobs Found
                  </h3>

                  <p className="mt-1 text-xs text-text-muted">
                    Try changing your search or filters to find more
                    opportunities.
                  </p>

                  <button
                    onClick={clearFilters}
                    className="mt-4 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover"
                  >
                    Clear All Filters
                  </button>
                </div>
              )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                <p className="text-xs text-text-muted">
                  Page {currentPage} of {totalPages}
                </p>

                <div className="flex items-center gap-2">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((prev) => prev - 1)}
                    className="rounded-lg border border-border px-3 py-2 text-xs font-medium text-text disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    ← Previous
                  </button>

                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((prev) => prev + 1)}
                    className="rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next →
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
