"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import axiosInstance from "@/lib/axios";

export default function SaveJobButton({ jobId }) {
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  // Check whether this job is already saved
  useEffect(() => {
    const checkSavedJob = async () => {
      try {
        const response = await axiosInstance.get("/candidate/saved-jobs");

        const saved = response.data.savedJobs.some(
          (item) => item.job?._id === jobId,
        );

        setIsSaved(saved);
      } catch (error) {
        setIsSaved(false);
      } finally {
        setChecking(false);
      }
    };

    if (jobId) {
      setChecking(true);
      checkSavedJob();
    }
  }, [jobId]);

  const handleSave = async () => {
    if (loading || checking) return;

    try {
      setLoading(true);

      if (isSaved) {
        await axiosInstance.delete("/candidate/saved-jobs", {
          data: { jobId },
        });

        setIsSaved(false);
        toast.success("Job removed from saved jobs.");
      } else {
        await axiosInstance.post("/candidate/saved-jobs", {
          jobId,
        });

        setIsSaved(true);
        toast.success("Job saved successfully.");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleSave}
      disabled={loading || checking}
      className={`mt-2 flex w-full items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
        isSaved
          ? "border-primary bg-primary-light text-primary"
          : "border-border bg-background text-text hover:border-primary hover:text-primary"
      }`}
    >
      {loading || checking ? (
        <>
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
          {checking ? "" : "Please wait..."}
        </>
      ) : (
        <>
          <span>{isSaved ? "♥" : "♡"}</span>
          {isSaved ? "Saved" : "Save Job"}
        </>
      )}
    </button>
  );
}
