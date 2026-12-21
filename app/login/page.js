"use client";

import axiosInstance from "@/lib/axios";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation"; 

export default function LoginPage() {
  const [userType, setUserType] = useState("candidate");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");

  // Handle Input Changes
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

    setSuccessMessage("");
    setApiError("");
  };

  // Validate Form
  const validateForm = () => {
    const newErrors = {};

    // Email Validation
    if (!formData.email.trim()) {
      newErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = "Please enter a valid email address.";
    }

    // Password Validation
    if (!formData.password) {
      newErrors.password = "Password is required.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Handle Form Submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    setSuccessMessage("");
    setApiError("");

    const isValid = validateForm();

    if (!isValid) return;

    try {
      setLoading(true);

      const response = await axiosInstance.post("/auth/login", {
        email: formData.email.trim(),
        password: formData.password,
      });

      if (response.data.success) {
        setSuccessMessage("Login successful! Redirecting...");

        const role = response.data.user.role;

        // Role-based Dashboard Redirect
        if (role === "candidate") {
          router.push("/candidate/dashboard");
        } else if (role === "recruiter") {
          router.push("/recruiter/dashboard");
        } else if (role === "admin") {
          router.push("/admin/dashboard");
        } else if (role === "superadmin") {
          router.push("/superadmin/dashboard");
        }
      }
    } catch (error) {
      setApiError(
        error.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field) =>
    `w-full rounded-lg border ${
      errors[field] ? "border-red-500" : "border-border"
    } bg-background px-3 py-2.5 text-sm text-text outline-none transition placeholder:text-text-muted/70 focus:border-primary`;

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-3 py-8 sm:px-5">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-2xl border border-border bg-surface shadow-sm md:grid-cols-2">
        {/* Left Side - Welcome */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-primary p-7 text-white md:flex">
          <div className="relative z-10">
            <Link href="/" className="inline-flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-lg font-extrabold text-primary">
                J
              </span>
              <span className="text-lg font-bold">JobNexa</span>
            </Link>

            <div className="mt-16">
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
                Welcome Back
              </span>

              <h1 className="mt-5 text-3xl font-bold leading-tight">
                Your Next Career Move Starts Here.
              </h1>

              <p className="mt-4 text-sm leading-6 text-white/80">
                Sign in to discover opportunities, connect with top companies
                and take your career to the next level.
              </p>
            </div>
          </div>

          <div className="relative z-10 rounded-xl border border-white/20 bg-white/10 p-4">
            <p className="text-sm font-medium">
              Find opportunities that match your ambition.
            </p>
            <p className="mt-2 text-xs text-white/70">
              Build your future with JobNexa.
            </p>
          </div>

          <div className="absolute -bottom-20 -right-16 h-64 w-64 rounded-full border-[35px] border-white/10" />
          <div className="absolute -right-10 top-20 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
        </div>

        {/* Right Side - Login Form */}
        <div className="p-5 sm:p-7">
          <div className="mb-6 md:hidden">
            <Link href="/" className="inline-flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-lg font-extrabold text-white">
                J
              </span>
              <span className="text-lg font-bold text-text">JobNexa</span>
            </Link>
          </div>

          <div>
            <h2 className="text-xl font-bold text-text">Sign In</h2>
            <p className="mt-1 text-xs text-text-muted">
              Welcome back! Please enter your details.
            </p>
          </div>

          {/* User Type */}
          <div className="mt-5">
            <label className="mb-2 block text-xs font-semibold text-text">
              Login As
            </label>

            <div className="grid grid-cols-2 gap-2 rounded-lg bg-background p-1">
              <button
                type="button"
                onClick={() => setUserType("candidate")}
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
                onClick={() => setUserType("recruiter")}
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
          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-xs font-semibold text-text"
              >
                Email Address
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

            {/* Password */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="text-xs font-semibold text-text"
                >
                  Password
                </label>

                <Link
                  href="/forgot-password"
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>

              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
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

            {/* Remember Me */}
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-3.5 w-3.5 accent-primary"
              />
              <span className="text-xs text-text-muted">Remember me</span>
            </label>

            {/* Success Message */}
            {successMessage && (
              <p className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-xs text-green-700">
                {successMessage}
              </p>
            )}

            {/* API Error Message */}
            {apiError && (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600"
              >
                {apiError}
              </p>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>
          </form>

          {/* Divider */}
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-[11px] text-text-muted">
              OR CONTINUE WITH
            </span>
            <div className="h-px flex-1 bg-border" />
          </div>

          {/* Google Login UI */}
          <button
            type="button"
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-surface py-2.5 text-xs font-semibold text-text transition hover:bg-background"
          >
            <span className="text-base font-bold">G</span>
            Continue with Google
          </button>

          {/* Register Link */}
          <p className="mt-6 text-center text-xs text-text-muted">
            Don't have an account?{" "}
            <Link
              href="/register"
              className="font-bold text-primary hover:underline"
            >
              Create Account
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
