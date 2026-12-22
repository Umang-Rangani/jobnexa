"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import RecruiterHeader from "@/components/layout/RecruiterHeader";
import axiosInstance from "@/lib/axios";
import { toast } from "sonner";
import Breadcrumb from "@/components/common/Breadcrumb";
import LoadingSpinner from "@/components/common/LoadingSpinner";

const initialFormData = {
  title: "",
  description: "",
  responsibilities: "",
  requirements: "",
  skills: "",
  category: "",
  employmentType: "Full Time",
  workMode: "On-site",
  experience: "",
  salaryMin: "",
  salaryMax: "",
  location: "",
  vacancies: 1,
  applicationDeadline: "",
};

export default function JobForm({ mode = "create", jobId = null }) {
  const router = useRouter();
  const isEdit = mode === "edit";

  const [formData, setFormData] = useState(initialFormData);
  const [loading, setLoading] = useState(false);
  const [fetchingJob, setFetchingJob] = useState(isEdit);

  // Fetch Existing Job Data in Edit Mode
  useEffect(() => {
    if (!isEdit || !jobId) return;

    const fetchJob = async () => {
      try {
        setFetchingJob(true);

        const response = await axiosInstance.get(`/recruiter/jobs/${jobId}`);
        const job = response.data.job;

        setFormData({
          title: job.title || "",
          description: job.description || "",
          responsibilities: (job.responsibilities || []).join("\n"),
          requirements: (job.requirements || []).join("\n"),
          skills: (job.skills || []).join(", "),
          category: job.category || "",
          employmentType: job.employmentType || "Full Time",
          workMode: job.workMode || "On-site",
          experience: job.experience || "",
          salaryMin: job.salaryMin ?? "",
          salaryMax: job.salaryMax ?? "",
          location: job.location || "",
          vacancies: job.vacancies || 1,
          applicationDeadline: job.applicationDeadline
            ? new Date(job.applicationDeadline).toISOString().split("T")[0]
            : "",
        });
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Failed to load job details.",
        );
      } finally {
        setFetchingJob(false);
      }
    };

    fetchJob();
  }, [isEdit, jobId]);

  // Handle Input Changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle Form Submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      const payload = {
        ...formData,
        responsibilities: formData.responsibilities
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean),

        requirements: formData.requirements
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean),

        skills: formData.skills
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      };

      const response = isEdit
        ? await axiosInstance.put(`/recruiter/jobs/${jobId}`, payload)
        : await axiosInstance.post("/recruiter/jobs", payload);

      toast.success(
        response.data.message ||
          (isEdit ? "Job updated successfully!" : "Job posted successfully!"),
      );

      router.push("/recruiter/jobs");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          (isEdit ? "Failed to update job." : "Failed to post job."),
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-text outline-none transition focus:border-primary";

  const labelClass = "mb-1.5 block text-xs font-semibold text-text";

  // Loading State
  if (fetchingJob) {
    return (
      <>
        <RecruiterHeader />
        <LoadingSpinner message="Loading Job Information..." />
      </>
    );
  }

  return (
    <>
      <RecruiterHeader />

      <main className="min-h-screen bg-background">
        <section className="space-y-5 px-3 py-5 sm:px-6 lg:px-8">
          {/* Job Form Card */}
          <div className="rounded-xl border border-border bg-surface ">
            {/* Form Header */}
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-sm font-bold text-text">
                {isEdit ? "Edit Job Information" : "Job Information"}
              </h2>

              <p className="mt-1 text-xs text-text-muted">
                {isEdit
                  ? "Update the details of your job opening."
                  : "Fill in the details about your job opening."}
              </p>
            </div>
          </div>

          {/* Breadcrumb - Outside Job Form Card */}
          <Breadcrumb
            items={[
              { label: "Recruiter", href: "/recruiter/dashboard" },
              { label: "Manage Jobs", href: "/recruiter/jobs" },
              { label: isEdit ? "Edit Job" : "Create Job" },
            ]}
          />
          <div className="rounded-xl border border-border bg-surface">
            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5 p-5">
              {/* Job Title */}
              <div>
                <label className={labelClass}>Job Title *</label>

                <input
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g. Frontend Developer"
                  className={inputClass}
                  required
                />
              </div>

              {/* Category and Employment */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Job Category *</label>

                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  >
                    <option value="">Select category</option>
                    <option value="Software Development">
                      Software Development
                    </option>
                    <option value="Web Development">Web Development</option>
                    <option value="Design">Design</option>
                    <option value="Data Science">Data Science</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Sales">Sales</option>
                    <option value="Finance">Finance</option>
                    <option value="Human Resources">Human Resources</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Employment Type *</label>

                  <select
                    name="employmentType"
                    value={formData.employmentType}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  >
                    <option value="Full Time">Full Time</option>
                    <option value="Part Time">Part Time</option>
                    <option value="Internship">Internship</option>
                    <option value="Contract">Contract</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Work Mode *</label>

                  <select
                    name="workMode"
                    value={formData.workMode}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  >
                    <option value="On-site">On-site</option>
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Experience *</label>

                  <select
                    name="experience"
                    value={formData.experience}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  >
                    <option value="">Select experience</option>
                    <option value="Fresher">Fresher</option>
                    <option value="0-1 Years">0-1 Years</option>
                    <option value="1-3 Years">1-3 Years</option>
                    <option value="3-5 Years">3-5 Years</option>
                    <option value="5-8 Years">5-8 Years</option>
                    <option value="8+ Years">8+ Years</option>
                  </select>
                </div>
              </div>

              {/* Location and Vacancies */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Job Location *</label>

                  <input
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="Ahmedabad, India"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Number of Vacancies *</label>

                  <input
                    type="number"
                    name="vacancies"
                    value={formData.vacancies}
                    onChange={handleChange}
                    min="1"
                    className={inputClass}
                    required
                  />
                </div>
              </div>

              {/* Salary */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Minimum Salary (₹ / Year)
                  </label>

                  <input
                    type="number"
                    name="salaryMin"
                    value={formData.salaryMin}
                    onChange={handleChange}
                    placeholder="300000"
                    min="0"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Maximum Salary (₹ / Year)
                  </label>

                  <input
                    type="number"
                    name="salaryMax"
                    value={formData.salaryMax}
                    onChange={handleChange}
                    placeholder="600000"
                    min="0"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Deadline */}
              <div>
                <label className={labelClass}>Application Deadline *</label>

                <input
                  type="date"
                  name="applicationDeadline"
                  value={formData.applicationDeadline}
                  onChange={handleChange}
                  min={new Date().toISOString().split("T")[0]}
                  className={inputClass}
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className={labelClass}>Job Description *</label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={5}
                  placeholder="Describe the job role..."
                  className={`${inputClass} resize-y`}
                  required
                />
              </div>

              {/* Responsibilities */}
              <div>
                <label className={labelClass}>Responsibilities</label>

                <textarea
                  name="responsibilities"
                  value={formData.responsibilities}
                  onChange={handleChange}
                  rows={4}
                  placeholder={
                    "Develop web applications\nWrite clean code\nCollaborate with team"
                  }
                  className={`${inputClass} resize-y`}
                />

                <p className="mt-1 text-[10px] text-text-muted">
                  Write each responsibility on a new line.
                </p>
              </div>

              {/* Requirements */}
              <div>
                <label className={labelClass}>Requirements</label>

                <textarea
                  name="requirements"
                  value={formData.requirements}
                  onChange={handleChange}
                  rows={4}
                  placeholder={
                    "Bachelor's degree\nGood communication skills\nProblem solving"
                  }
                  className={`${inputClass} resize-y`}
                />

                <p className="mt-1 text-[10px] text-text-muted">
                  Write each requirement on a new line.
                </p>
              </div>

              {/* Skills */}
              <div>
                <label className={labelClass}>Required Skills</label>

                <input
                  name="skills"
                  value={formData.skills}
                  onChange={handleChange}
                  placeholder="React, Next.js, Node.js, MongoDB"
                  className={inputClass}
                />

                <p className="mt-1 text-[10px] text-text-muted">
                  Separate skills using commas.
                </p>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap justify-end gap-3 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => {
                    if (isEdit) {
                      router.push("/recruiter/jobs");
                    } else {
                      setFormData({ ...initialFormData });
                      toast.info("Job form has been reset.");
                    }
                  }}
                  className="rounded-lg border border-border px-5 py-2.5 text-xs font-semibold text-text hover:bg-background"
                >
                  {isEdit ? "Cancel" : "Reset"}
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-lg bg-primary px-5 py-2.5 text-xs font-semibold text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading
                    ? isEdit
                      ? "Updating Job..."
                      : "Posting Job..."
                    : isEdit
                      ? "Update Job"
                      : "Post Job"}
                </button>
              </div>
            </form>
          </div>
        </section>
      </main>
    </>
  );
}
