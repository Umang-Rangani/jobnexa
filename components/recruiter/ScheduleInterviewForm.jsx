"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import RecruiterHeader from "@/components/layout/RecruiterHeader";
import axiosInstance from "@/lib/axios";
import { toast } from "sonner";
import Breadcrumb from "@/components/common/Breadcrumb";
import LoadingSpinner from "@/components/common/LoadingSpinner";

const initialFormData = {
  applicationId: "",
  title: "",
  interviewDate: "",
  interviewTime: "",
  duration: "30",
  interviewMode: "Online",
  meetingLink: "",
  location: "",
  notes: "",
};

export default function ScheduleInterviewForm({ mode = "create" }) {
  const router = useRouter();
  const params = useParams();
  const id = params.id;

  const [applications, setApplications] = useState([]);
  const [formData, setFormData] = useState(initialFormData);

  const [loading, setLoading] = useState(false);
  const [fetchingApplications, setFetchingApplications] = useState(true);

  const [interviewDetails, setInterviewDetails] = useState(null);
  const [fetchingInterview, setFetchingInterview] = useState(false);

  const today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  const minDate = today.toISOString().split("T")[0];

  // Fetch Recruiter's Applications
  useEffect(() => {
    if (mode !== "create") {
      setFetchingApplications(false);
      return;
    }

    const fetchApplications = async () => {
      try {
        const response = await axiosInstance.get("/recruiter/applications");

        setApplications(response.data.applications || []);
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Failed to load applications.",
        );
      } finally {
        setFetchingApplications(false);
      }
    };

    fetchApplications();
  }, [mode]);

  // Fetch Interview Details for Edit Mode
  useEffect(() => {
    if (mode !== "edit" || !id) return;

    const fetchInterviewDetails = async () => {
      try {
        setFetchingInterview(true);

        const response = await axiosInstance.get(`/recruiter/interviews/${id}`);

        setInterviewDetails(response.data.interview);

        const interview = response.data.interview;

        const date = new Date(interview.interviewDate);

        const localDate = new Date(
          date.getTime() - date.getTimezoneOffset() * 60000,
        );

        setFormData({
          applicationId: interview.application?._id || "",
          title: interview.title || "",
          interviewDate: localDate.toISOString().slice(0, 10),
          interviewTime: date.toTimeString().slice(0, 5),
          duration: String(interview.duration || 30),
          interviewMode: interview.interviewMode || "Online",
          meetingLink: interview.meetingLink || "",
          location: interview.location || "",
          notes: interview.notes || "",
        });
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Failed to load interview details.",
        );

        router.push("/recruiter/interviews");
      } finally {
        setFetchingInterview(false);
      }
    };

    fetchInterviewDetails();
  }, [mode, id, router]);

  // Handle Input Changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Selected Application
  const selectedApplication = applications.find(
    (item) => item._id === formData.applicationId,
  );

  // Handle Form Submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (mode === "create" && !formData.applicationId) {
      toast.error("Please select a candidate application.");
      return;
    }

    const interviewDate = new Date(
      `${formData.interviewDate}T${formData.interviewTime}`,
    );

    if (interviewDate <= new Date()) {
      toast.error("Please select a future date and time.");
      return;
    }

    if (formData.interviewMode === "Online" && !formData.meetingLink.trim()) {
      toast.error("Please enter meeting link.");
      return;
    }

    if (formData.interviewMode === "Offline" && !formData.location.trim()) {
      toast.error("Please enter interview location.");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        title: formData.title.trim(),
        interviewDate: interviewDate.toISOString(),
        duration: Number(formData.duration),
        interviewMode: formData.interviewMode,
        meetingLink: formData.meetingLink.trim(),
        location: formData.location.trim(),
        notes: formData.notes.trim(),
      };

      const response =
        mode === "create"
          ? await axiosInstance.post("/recruiter/interviews", {
              ...payload,
              applicationId: formData.applicationId,
            })
          : await axiosInstance.patch(`/recruiter/interviews/${id}`, payload);

      toast.success(
        response.data.message ||
          (mode === "edit"
            ? "Interview updated successfully!"
            : "Interview scheduled successfully!"),
      );

      router.push(
        mode === "edit"
          ? `/recruiter/interviews/${id}`
          : "/recruiter/interviews",
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to schedule interview.",
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-text outline-none transition focus:border-primary";

  const labelClass = "mb-1.5 block text-xs font-semibold text-text";

  // Loading State
  if (fetchingApplications || fetchingInterview) {
    return (
      <>
        <RecruiterHeader />
        <LoadingSpinner
          message={
            mode === "edit"
              ? "Loading Interview Details..."
              : "Loading Applications..."
          }
        />
      </>
    );
  }

  return (
    <>
      <RecruiterHeader />

      <main className="min-h-screen bg-background">
        <section className="w-full px-3 py-5 sm:px-6 lg:px-8">
          {/* Page Heading */}
          <h1 className="mb-2 text-lg font-bold text-text">
            {mode === "edit" ? "Edit Interview" : "Schedule Interview"}
          </h1>

          {/* Breadcrumb */}
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Recruiter", href: "/recruiter/dashboard" },
              { label: "Interviews", href: "/recruiter/interviews" },
              {
                label:
                  mode === "edit" ? "Edit Interview" : "Schedule Interview",
              },
            ]}
          />

          {/* No Applications */}
          {mode === "create" && applications.length === 0 ? (
            <div className="rounded-xl border border-border bg-surface p-6 text-center">
              <h2 className="text-sm font-bold text-text">
                No Applications Available
              </h2>

              <p className="mt-2 text-xs text-text-muted">
                Candidate applications are required before scheduling an
                interview.
              </p>

              <Link
                href="/recruiter/applications"
                className="mt-4 inline-flex rounded-lg bg-primary px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-primary-hover"
              >
                View Applications
              </Link>
            </div>
          ) : (
            /* Interview Form Card */
            <div className="rounded-xl border border-border bg-surface">
              <form onSubmit={handleSubmit} className="space-y-5 p-5">
                {/* Candidate Application */}
                {mode === "create" && (
                  <div>
                    <label className={labelClass}>
                      Select Candidate Application *
                    </label>

                    <select
                      name="applicationId"
                      value={formData.applicationId}
                      onChange={handleChange}
                      className={inputClass}
                      required
                    >
                      <option value="">Select candidate and job</option>

                      {applications.map((application) => (
                        <option key={application._id} value={application._id}>
                          {application.candidate?.name || "Unknown Candidate"}
                          {" - "}
                          {application.job?.title || "Unknown Job"}
                        </option>
                      ))}
                    </select>

                    <p className="mt-1 text-[10px] text-text-muted">
                      Select the candidate application for this interview.
                    </p>
                  </div>
                )}

                {/* Selected Candidate Details */}
                {selectedApplication && (
                  <div className="grid grid-cols-1 gap-3 rounded-lg border border-border bg-background p-3 sm:grid-cols-3">
                    <div>
                      <p className="text-[10px] text-text-muted">Candidate</p>

                      <p className="mt-1 text-xs font-semibold text-text">
                        {selectedApplication.candidate?.name || "N/A"}
                      </p>

                      <p className="mt-1 break-all text-[10px] text-text-muted">
                        {selectedApplication.candidate?.email || "N/A"}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] text-text-muted">
                        Job Position
                      </p>

                      <p className="mt-1 text-xs font-semibold text-text">
                        {selectedApplication.job?.title || "N/A"}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] text-text-muted">Company</p>

                      <p className="mt-1 text-xs font-semibold text-text">
                        {selectedApplication.job?.company?.companyName || "N/A"}
                      </p>
                    </div>
                  </div>
                )}

                {/* Existing Interview Candidate Details */}
                {mode === "edit" && interviewDetails && (
                  <div className="grid grid-cols-1 gap-3 rounded-lg border border-border bg-background p-3 sm:grid-cols-3">
                    <div>
                      <p className="text-[10px] text-text-muted">Candidate</p>

                      <p className="mt-1 text-xs font-semibold text-text">
                        {interviewDetails.candidate?.name || "N/A"}
                      </p>

                      <p className="mt-1 break-all text-[10px] text-text-muted">
                        {interviewDetails.candidate?.email || "N/A"}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] text-text-muted">
                        Job Position
                      </p>

                      <p className="mt-1 text-xs font-semibold text-text">
                        {interviewDetails.job?.title || "N/A"}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] text-text-muted">Company</p>

                      <p className="mt-1 text-xs font-semibold text-text">
                        {interviewDetails.job?.company?.companyName || "N/A"}
                      </p>
                    </div>
                  </div>
                )}

                {/* Interview Title */}
                <div>
                  <label className={labelClass}>Interview Title *</label>

                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="e.g. Technical Interview - Round 1"
                    className={inputClass}
                    maxLength={100}
                    required
                  />
                </div>

                {/* Date and Time */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Interview Date *</label>

                    <input
                      type="date"
                      name="interviewDate"
                      value={formData.interviewDate}
                      onChange={handleChange}
                      min={minDate}
                      className={inputClass}
                      required
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Interview Time *</label>

                    <input
                      type="time"
                      name="interviewTime"
                      value={formData.interviewTime}
                      onChange={handleChange}
                      className={inputClass}
                      required
                    />
                  </div>
                </div>

                {/* Duration and Mode */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Interview Duration *</label>

                    <select
                      name="duration"
                      value={formData.duration}
                      onChange={handleChange}
                      className={inputClass}
                      required
                    >
                      <option value="15">15 Minutes</option>
                      <option value="30">30 Minutes</option>
                      <option value="45">45 Minutes</option>
                      <option value="60">1 Hour</option>
                      <option value="90">1 Hour 30 Minutes</option>
                      <option value="120">2 Hours</option>
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Interview Mode *</label>

                    <select
                      name="interviewMode"
                      value={formData.interviewMode}
                      onChange={handleChange}
                      className={inputClass}
                      required
                    >
                      <option value="Online">Online</option>
                      <option value="Offline">Offline</option>
                    </select>
                  </div>
                </div>

                {/* Online Meeting Link */}
                {formData.interviewMode === "Online" && (
                  <div>
                    <label className={labelClass}>Meeting Link *</label>

                    <input
                      type="url"
                      name="meetingLink"
                      value={formData.meetingLink}
                      onChange={handleChange}
                      placeholder="https://meet.google.com/..."
                      className={inputClass}
                      required
                    />
                  </div>
                )}

                {/* Offline Location */}
                {formData.interviewMode === "Offline" && (
                  <div>
                    <label className={labelClass}>Interview Location *</label>

                    <input
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      placeholder="Enter interview location"
                      className={inputClass}
                      required
                    />
                  </div>
                )}

                {/* Additional Notes */}
                <div>
                  <label className={labelClass}>Additional Notes</label>

                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    rows={4}
                    maxLength={1000}
                    placeholder="Enter interview instructions or additional information..."
                    className={`${inputClass} resize-y`}
                  />

                  <p className="mt-1 text-right text-[10px] text-text-muted">
                    {formData.notes.length}/1000 characters
                  </p>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap justify-end gap-3 border-t border-border pt-4">
                  <button
                    type="button"
                    onClick={() => router.push("/recruiter/interviews")}
                    className="rounded-lg border border-border px-5 py-2.5 text-xs font-semibold text-text transition hover:bg-background"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={loading}
                    className="rounded-lg bg-primary px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading
                      ? mode === "edit"
                        ? "Updating..."
                        : "Scheduling..."
                      : mode === "edit"
                        ? "Update Interview"
                        : "Schedule Interview"}
                  </button>
                </div>
              </form>
            </div>
          )}
        </section>
      </main>
    </>
  );
}
