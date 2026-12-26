"use client";

import { useState } from "react";
import axiosInstance from "@/lib/axios";
import { toast } from "sonner";
import {
  X,
  FileText,
  Upload,
  LoaderCircle,
  Eye,
  CheckCircle2,
  UserRound,
} from "lucide-react";

export default function ApplyJobButton({ jobId }) {
  const [isOpen, setIsOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [resume, setResume] = useState(null);
  const [existingResume, setExistingResume] = useState("");
  const [checkingProfile, setCheckingProfile] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Check Candidate Profile Before Opening Modal
  const handleOpenModal = async () => {
    try {
      setCheckingProfile(true);

      const response = await axiosInstance.get("/candidate/profile");

      const { user, profile } = response.data;

      const missingFields = [];

      if (!user?.name?.trim()) missingFields.push("Full Name");
      if (!user?.email?.trim()) missingFields.push("Email");
      if (!profile?.phone?.trim()) missingFields.push("Phone");
      if (!profile?.location?.trim()) missingFields.push("Location");

      if (!profile?.dateOfBirth || new Date(profile.dateOfBirth) > new Date()) {
        missingFields.push("Date of Birth");
      }

      if (!profile?.gender) missingFields.push("Gender");

      if (!profile?.professionalTitle?.trim()) {
        missingFields.push("Professional Title");
      }

      if (!profile?.experience?.trim()) {
        missingFields.push("Experience");
      }

      if (!profile?.skills?.length) {
        missingFields.push("Skills");
      }

      if (!profile?.summary?.trim()) {
        missingFields.push("Summary");
      }

      if (!profile?.resume?.trim()) {
        missingFields.push("Resume");
      }

      if (missingFields.length > 0) {
        toast.error(
          `Please complete your profile. Missing: ${missingFields.join(", ")}`,
          { duration: 5000 },
        );
        return;
      }

      setExistingResume(profile.resume);
      setResume(null);
      setIsOpen(true);
    } catch (error) {
      if (error.response?.status === 401) {
        toast.error("Please login as a candidate to apply.");
      } else {
        toast.error(
          error.response?.data?.message ||
            "Unable to check your profile. Please try again.",
        );
      }
    } finally {
      setCheckingProfile(false);
    }
  };

  // Submit Application
  const handleApply = async (e) => {
    e.preventDefault();

    if (!resume && !existingResume) {
      toast.error("Please select your resume.");
      return;
    }

    try {
      setSubmitting(true);

      let resumeUrl = existingResume;

      // Upload only when a new resume is selected
      if (resume) {
        const formData = new FormData();
        formData.append("resume", resume);

        const uploadResponse = await axiosInstance.post(
          "/candidate/resume",
          formData,
        );

        resumeUrl = uploadResponse.data.resume;
      }

      // Submit Job Application
      const applicationResponse = await axiosInstance.post(
        "/candidate/applications",
        {
          jobId,
          coverLetter,
          resume: resumeUrl,
        },
      );

      toast.success(
        applicationResponse.data.message ||
          "Application submitted successfully!",
      );

      setIsOpen(false);
      setCoverLetter("");
      setResume(null);
    } catch (error) {
      const data = error.response?.data;

      if (data?.profileIncomplete && data?.missingFields?.length) {
        toast.error(
          `Please complete your profile. Missing: ${data.missingFields.join(", ")}`,
          { duration: 5000 },
        );
      } else {
        toast.error(data?.message || "Failed to submit application.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleOpenModal}
        disabled={checkingProfile}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-bold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
      >
        {checkingProfile ? (
          <>
            <LoaderCircle size={17} className="animate-spin" />
            Checking Profile...
          </>
        ) : (
          "Apply for this Job →"
        )}
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-3">
          <div className="relative my-auto w-full max-w-lg rounded-xl border border-border bg-surface p-5 shadow-xl">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              disabled={submitting}
              className="absolute right-4 top-4 rounded-lg p-1 text-text-muted hover:bg-background disabled:opacity-50"
            >
              <X size={18} />
            </button>

            <h2 className="text-lg font-bold text-text">Apply for Job</h2>

            <p className="mt-1 text-xs text-text-muted">
              Submit your details to apply for this opportunity.
            </p>

            <form onSubmit={handleApply} className="mt-5 space-y-4">
              {/* Cover Letter */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-text">
                  Cover Letter
                </label>

                <textarea
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  rows={5}
                  placeholder="Tell the recruiter why you are suitable for this job..."
                  disabled={submitting}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-text outline-none focus:border-primary"
                />
              </div>

              {/* Existing Resume */}
              {existingResume && !resume && (
                <div>
                  <label className="mb-2 block text-xs font-semibold text-text">
                    Your Saved Resume
                  </label>

                  <div className="flex items-center gap-3 rounded-lg border border-border bg-background p-3">
                    <div className="rounded-lg bg-primary-light p-2 text-primary">
                      <FileText size={22} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-text">
                        Resume Available
                      </p>
                      <p className="mt-1 text-[11px] text-text-muted">
                        Your profile resume will be used.
                      </p>
                    </div>

                    <a
                      href="/api/candidate/profile/resume"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-primary hover:bg-primary-light"
                    >
                      <Eye size={15} />
                      View
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={() => setExistingResume("")}
                    className="mt-2 text-xs font-semibold text-primary hover:underline"
                  >
                    Change Resume
                  </button>
                </div>
              )}

              {/* New Resume Upload */}
              {(!existingResume || resume) && (
                <div>
                  <label className="mb-2 block text-xs font-semibold text-text">
                    {resume ? "Selected Resume" : "Upload Resume (PDF) *"}
                  </label>

                  <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-border bg-background p-4 transition hover:border-primary">
                    <div className="rounded-lg bg-primary-light p-2 text-primary">
                      <FileText size={22} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-text">
                        {resume ? resume.name : "Choose your resume"}
                      </p>

                      <p className="mt-1 text-[11px] text-text-muted">
                        PDF only · Maximum 5 MB
                      </p>
                    </div>

                    <Upload size={18} className="text-text-muted" />

                    <input
                      type="file"
                      accept=".pdf,application/pdf"
                      className="hidden"
                      disabled={submitting}
                      onChange={(e) => {
                        const file = e.target.files?.[0];

                        if (!file) return;

                        if (file.type !== "application/pdf") {
                          toast.error("Only PDF files are allowed.");
                          e.target.value = "";
                          setResume(null);
                          return;
                        }

                        if (file.size > 5 * 1024 * 1024) {
                          toast.error("Resume must be less than 5 MB.");
                          e.target.value = "";
                          setResume(null);
                          return;
                        }

                        setResume(file);
                      }}
                    />
                  </label>
                </div>
              )}

              {/* Resume Status */}
              {(existingResume || resume) && (
                <p className="flex items-center gap-2 text-xs font-medium text-green-600">
                  <CheckCircle2 size={15} />
                  Resume ready for application
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || (!existingResume && !resume)}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-bold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <LoaderCircle size={16} className="animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Application"
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
