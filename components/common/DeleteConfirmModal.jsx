"use client";

import { AlertTriangle, X } from "lucide-react";

export default function DeleteConfirmModal({
  confirmText = "Delete",
  loadingText = "Deleting...",
  confirmColor = "red",
  isOpen,
  onClose,
  onConfirm,
  loading = false,
  title = "Delete Job",
  message = "Are you sure you want to delete this job?",
  children,
  confirmDisabled = false,
}) {
  if (!isOpen) return null;

  // Confirm Button Theme
  const colorStyles =
    confirmColor === "orange"
      ? "bg-orange-500 hover:bg-orange-600"
      : confirmColor === "amber"
        ? "bg-amber-500 hover:bg-amber-600"
        : confirmColor === "darkRed"
          ? "bg-red-800 hover:bg-red-900"
          : confirmColor === "green"
            ? "bg-green-600 hover:bg-green-700"
            : "bg-red-600 hover:bg-red-700";

  // Icon Theme
  const iconStyles =
    confirmColor === "orange"
      ? "bg-orange-100 text-orange-600"
      : confirmColor === "amber"
        ? "bg-amber-100 text-amber-700"
        : confirmColor === "darkRed"
          ? "bg-red-100 text-red-800"
          : confirmColor === "green"
            ? "bg-green-100 text-green-600"
            : "bg-red-100 text-red-600";

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-xl">
        {/* Header */}
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-full ${iconStyles}`}
            >
              <AlertTriangle size={22} />
            </div>

            <h2 className="text-lg font-semibold text-text">{title}</h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading || confirmDisabled}
            className="rounded-lg p-2 text-text-muted hover:bg-background disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        {/* Message */}
        <p className="mb-6 text-sm leading-6 text-text-muted">{message}</p>

        {/* CUSTOM CONTENT */}
        {children && <div className="mb-6">{children}</div>}

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading || confirmDisabled}
            className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-text hover:bg-background disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={loading || confirmDisabled}
            className={`rounded-lg px-4 py-2 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${colorStyles}`}
          >
            {loading ? loadingText : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
