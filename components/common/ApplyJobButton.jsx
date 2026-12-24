"use client";

import { useState } from "react";
import axiosInstance from "@/lib/axios";
import { toast } from "sonner";
import { X, FileText, Upload, LoaderCircle } from "lucide-react";

export default function ApplyJobButton({ jobId }) {
  const [isOpen, setIsOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [resume, setResume] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleApply = async (e) => {
    e.preventDefault();

    if (!resume) {
      toast.error("Please select your resume.");
      return;
    }   

    try {
      setSubmitting(true);

      // 1. Upload Resume to Cloudinary
      const formData = new FormData();
      formData.append("resume", resume);

      const uploadResponse = await axiosInstance.post(
        "/candidate/resume",
        formData,
      );

      const resumeUrl = uploadResponse.data.resume;

      // 2. Submit Job Application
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
      toast.error(
        error.response?.data?.message || "Failed to submit application.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="mt-5 w-full rounded-lg bg-primary px-4 py-3 text-sm font-bold text-white transition hover:bg-primary-hover"
      >
        Apply for this Job →
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3">
          <div className="relative w-full max-w-lg rounded-xl border border-border bg-surface p-5 shadow-xl">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              disabled={submitting}
              className="absolute right-4 top-4 rounded-lg p-1 text-text-muted hover:bg-background"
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
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-text outline-none focus:border-primary"
                />
              </div>

              {/* Resume Upload */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-text">
                  Upload Resume (PDF) *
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

              <button
                type="submit"
                disabled={submitting}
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
