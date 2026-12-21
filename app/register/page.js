"use client";

import axiosInstance from "@/lib/axios";
import Link from "next/link";
import { useState } from "react";

export default function RegisterPage() {
  const [userType, setUserType] = useState("candidate");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    companyName: "",
    designation: "",
    password: "",
    confirmPassword: "",
    terms: false,
  });

  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState("");

  // Input Change Handler
  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;

    const updatedValue = type === "checkbox" ? checked : value;

    setFormData((prev) => ({
      ...prev,
      [name]: updatedValue,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    setSuccess("");
    setApiError("");
  };

  // Validation Function
  const validateForm = () => {
    const newErrors = {};

    // Full Name Validation
    if (!formData.name.trim()) {
      newErrors.name = "Full name is required.";
    } else if (formData.name.trim().length < 2) {
      newErrors.name = "Name must contain at least 2 characters.";
    }

    // Email Validation
    if (!formData.email.trim()) {
      newErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = "Please enter a valid email address.";
    }

    // Recruiter Validation
    if (userType === "recruiter") {
      if (!formData.companyName.trim()) {
        newErrors.companyName = "Company name is required.";
      }

      if (!formData.designation.trim()) {
        newErrors.designation = "Designation is required.";
      }
    }

    // Password Validation
    if (!formData.password) {
      newErrors.password = "Password is required.";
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

    // Terms Validation
    if (!formData.terms) {
      newErrors.terms = "Please accept the Terms & Conditions.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Form Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();

    setSuccess("");
    setApiError("");

    const isValid = validateForm();

    if (!isValid) return;

    try {
      setLoading(true);

      const response = await axiosInstance.post("/auth/register", {
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        userType,
        ...(userType === "recruiter" && {
          companyName: formData.companyName.trim(),
          designation: formData.designation.trim(),
        }),
      });

      setSuccess(response.data.message);

      // Registration successful
      console.log("Registered User:", response.data.user);
    } catch (error) {
      setApiError(
        error.response?.data?.message ||
          "Registration failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Input Styling
  const inputClass = (field) =>
    `w-full rounded-md border ${
      errors[field] ? "border-red-500" : "border-border"
    } bg-background px-3 py-2 text-xs text-text outline-none transition placeholder:text-text-muted/70 focus:border-primary`;

  return (
    <main className="flex min-h-[calc(100svh-0px)] items-center justify-center bg-background px-3 py-3 sm:px-5">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-xl border border-border bg-surface shadow-sm md:grid-cols-[0.85fr_1.15fr]">
        {/* Left Welcome Section */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-primary p-6 text-white md:flex">
          <div className="relative z-10">
            <Link href="/" className="inline-flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-lg font-extrabold text-primary">
                J
              </span>
              <span className="text-lg font-bold">JobNexa</span>
            </Link>

            <div className="mt-10">
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
                Join JobNexa
              </span>

              <h1 className="mt-5 text-3xl font-bold leading-tight">
                Your Future Begins With One Step.
              </h1>

              <p className="mt-4 text-sm leading-6 text-white/80">
                Create your account and unlock new career opportunities. Connect
                with companies and build your professional journey.
              </p>
            </div>
          </div>

          <div className="relative z-10 rounded-xl border border-white/20 bg-white/10 p-4">
            <p className="text-sm font-semibold">
              One Platform. Endless Opportunities.
            </p>
            <p className="mt-2 text-xs text-white/70">
              Find jobs, discover talent and grow together.
            </p>
          </div>

          <div className="absolute -bottom-20 -right-16 h-64 w-64 rounded-full border-[35px] border-white/10" />
          <div className="absolute -right-10 top-20 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
        </div>

        {/* Registration Form */}
        <div className="p-4 sm:p-5 md:p-6">
          {/* Mobile Logo */}
          <div className="mb-5 md:hidden">
            <Link href="/" className="inline-flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-lg font-extrabold text-white">
                J
              </span>
              <span className="text-lg font-bold text-text">JobNexa</span>
            </Link>
          </div>

          <div>
            <h2 className="text-xl font-bold text-text">Create Your Account</h2>
            <p className="mt-1 text-xs text-text-muted">
              Join JobNexa and start your journey today.
            </p>
          </div>

          {/* Account Type */}
          <div className="mt-5">
            <label className="mb-2 block text-xs font-semibold text-text">
              Register As
            </label>

            <div className="grid grid-cols-2 gap-2 rounded-lg bg-background p-1">
              <button
                type="button"
                onClick={() => {
                  setUserType("candidate");
                  setErrors({});
                  setSuccess("");
                }}
                className={`rounded-md py-2 text-xs font-semibold transition ${
                  userType === "candidate"
                    ? "bg-primary text-white shadow-sm"
                    : "text-text-muted hover:text-text"
                }`}
              >
                Candidate
              </button>

              <button
                type="button"
                onClick={() => {
                  setUserType("recruiter");
                  setErrors({});
                  setSuccess("");
                }}
                className={`rounded-md py-2 text-xs font-semibold transition ${
                  userType === "recruiter"
                    ? "bg-primary text-white shadow-sm"
                    : "text-text-muted hover:text-text"
                }`}
              >
                Recruiter
              </button>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-3.5">
            {/* Full Name */}
            <div>
              <label
                htmlFor="name"
                className="mb-1.5 block text-xs font-semibold text-text"
              >
                Full Name
              </label>

              <input
                id="name"
                name="name"
                type="text"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                autoComplete="name"
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "name-error" : undefined}
                className={inputClass("name")}
              />

              {errors.name && (
                <p id="name-error" className="mt-1 text-[11px] text-red-500">
                  {errors.name}
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-xs font-semibold text-text"
              >
                {userType === "recruiter" ? "Work Email" : "Email Address"}
              </label>

              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "email-error" : undefined}
                className={inputClass("email")}
              />

              {errors.email && (
                <p id="email-error" className="mt-1 text-[11px] text-red-500">
                  {errors.email}
                </p>
              )}
            </div>

            {/* Recruiter Fields */}
            {userType === "recruiter" && (
              <>
                {/* Company Name */}
                <div>
                  <label
                    htmlFor="companyName"
                    className="mb-1.5 block text-xs font-semibold text-text"
                  >
                    Company Name
                  </label>

                  <input
                    id="companyName"
                    name="companyName"
                    type="text"
                    placeholder="Enter company name"
                    value={formData.companyName}
                    onChange={handleChange}
                    aria-invalid={!!errors.companyName}
                    aria-describedby={
                      errors.companyName ? "company-error" : undefined
                    }
                    className={inputClass("companyName")}
                  />

                  {errors.companyName && (
                    <p
                      id="company-error"
                      className="mt-1 text-[11px] text-red-500"
                    >
                      {errors.companyName}
                    </p>
                  )}
                </div>

                {/* Designation */}
                <div>
                  <label
                    htmlFor="designation"
                    className="mb-1.5 block text-xs font-semibold text-text"
                  >
                    Your Designation
                  </label>

                  <input
                    id="designation"
                    name="designation"
                    type="text"
                    placeholder="e.g. HR Manager"
                    value={formData.designation}
                    onChange={handleChange}
                    aria-invalid={!!errors.designation}
                    aria-describedby={
                      errors.designation ? "designation-error" : undefined
                    }
                    className={inputClass("designation")}
                  />

                  {errors.designation && (
                    <p
                      id="designation-error"
                      className="mt-1 text-[11px] text-red-500"
                    >
                      {errors.designation}
                    </p>
                  )}
                </div>
              </>
            )}

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-xs font-semibold text-text"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Minimum 8 characters"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  aria-invalid={!!errors.password}
                  aria-describedby={
                    errors.password ? "password-error" : undefined
                  }
                  className={`${inputClass("password")} pr-16`}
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
                <p
                  id="password-error"
                  className="mt-1 text-[11px] text-red-500"
                >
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
                Confirm Password
              </label>

              <div className="relative">
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Re-enter your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  aria-invalid={!!errors.confirmPassword}
                  aria-describedby={
                    errors.confirmPassword
                      ? "confirm-password-error"
                      : undefined
                  }
                  className={`${inputClass("confirmPassword")} pr-16`}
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
                <p
                  id="confirm-password-error"
                  className="mt-1 text-[11px] text-red-500"
                >
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            {/* Terms */}
            <div>
              <label className="flex cursor-pointer items-start gap-2 pt-1">
                <input
                  type="checkbox"
                  name="terms"
                  checked={formData.terms}
                  onChange={handleChange}
                  aria-invalid={!!errors.terms}
                  className="mt-0.5 h-3.5 w-3.5 accent-primary"
                />

                <span className="text-xs leading-5 text-text-muted">
                  I agree to the{" "}
                  <Link
                    href="/terms"
                    className="font-semibold text-primary hover:underline"
                  >
                    Terms & Conditions
                  </Link>{" "}
                  and{" "}
                  <Link
                    href="/privacy"
                    className="font-semibold text-primary hover:underline"
                  >
                    Privacy Policy
                  </Link>
                </span>
              </label>

              {errors.terms && (
                <p className="mt-1 text-[11px] text-red-500">{errors.terms}</p>
              )}
            </div>

            {/* Success Message */}
            {success && (
              <p
                role="status"
                className="rounded-lg bg-green-50 px-3 py-2 text-xs text-green-700"
              >
                {success}
              </p>
            )}

            {/* API Error Message */}
            {apiError && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600"
              >
                {apiError}
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          {/* Login Link */}
          <p className="mt-5 text-center text-xs text-text-muted">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-bold text-primary hover:underline"
            >
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
