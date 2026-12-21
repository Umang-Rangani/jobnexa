"use client";

import Link from "next/link";
import { useState } from "react";

export default function ResetPasswordPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState("");

  // Handle Input Change
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    setSuccess("");
  };

  // Validate Form
  const validateForm = () => {
    const newErrors = {};

    // Password Validation
    if (!formData.password) {
      newErrors.password = "New password is required.";
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must contain at least 8 characters.";
    } else if (!/[A-Z]/.test(formData.password)) {
      newErrors.password = "Include at least one uppercase letter.";
    } else if (!/[a-z]/.test(formData.password)) {
      newErrors.password = "Include at least one lowercase letter.";
    } else if (!/[0-9]/.test(formData.password)) {
      newErrors.password = "Include at least one number.";
    }

    // Confirm Password Validation
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password.";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Handle Submit
  const handleSubmit = (e) => {
    e.preventDefault();

    setSuccess("");

    const isValid = validateForm();

    if (!isValid) return;

    console.log("Reset Password Data:", formData);

    setSuccess(
      "Password validation successful! Backend integration is pending.",
    );
  };

  // Input Styling
  const inputClass = (field) =>
    `w-full rounded-lg border ${
      errors[field] ? "border-red-500" : "border-border"
    } bg-background px-3 py-2.5 pr-16 text-sm text-text outline-none transition placeholder:text-text-muted/70 focus:border-primary`;

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-3 py-5">
      <div className="w-full max-w-md rounded-xl border border-border bg-surface p-5 shadow-sm sm:p-7">
        {/* Logo */}
        <Link href="/" className="mb-7 inline-flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-lg font-extrabold text-white">
            J
          </span>
          <span className="text-lg font-bold text-text">JobNexa</span>
        </Link>

        {/* Heading */}
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              <path d="M12 15v3" />
            </svg>
          </div>

          <div>
            <h1 className="text-xl font-bold text-text">Reset Your Password</h1>

            <p className="mt-1 text-xs leading-5 text-text-muted">
              Create a new secure password for your JobNexa account.
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          {/* New Password */}
          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-xs font-semibold text-text"
            >
              New Password
            </label>

            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter new password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
                aria-invalid={!!errors.password}
                className={inputClass("password")}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-primary"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {errors.password && (
              <p className="mt-1 text-[11px] text-red-500" role="alert">
                {errors.password}
              </p>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label
              htmlFor="confirmPassword"
              className="mb-1.5 block text-xs font-semibold text-text"
            >
              Confirm New Password
            </label>

            <div className="relative">
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Re-enter new password"
                value={formData.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                aria-invalid={!!errors.confirmPassword}
                className={inputClass("confirmPassword")}
              />

              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-primary"
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </button>
            </div>

            {errors.confirmPassword && (
              <p className="mt-1 text-[11px] text-red-500" role="alert">
                {errors.confirmPassword}
              </p>
            )}
          </div>

          {/* Password Information */}
          <div className="rounded-lg bg-background p-3">
            <p className="mb-1 text-xs font-semibold text-text">
              Password Requirements
            </p>

            <ul className="space-y-1 text-[11px] text-text-muted">
              <li>• Minimum 8 characters</li>
              <li>• At least one uppercase letter</li>
              <li>• At least one lowercase letter</li>
              <li>• At least one number</li>
            </ul>
          </div>

          {/* Success */}
          {success && (
            <p
              className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-xs text-green-700"
              role="status"
            >
              {success}
            </p>
          )}

          {/* Submit */}
          <button
            type="submit"
            className="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
          >
            Reset Password
          </button>
        </form>

        {/* Back to Login */}
        <div className="mt-6 border-t border-border pt-4 text-center">
          <Link
            href="/login"
            className="text-xs font-semibold text-primary hover:underline"
          >
            ← Back to Sign In
          </Link>
        </div>
      </div>
    </main>
  );
}
