"use client";

import { useState } from "react";
import Link from "next/link";
import axiosInstance from "@/lib/axios";
import { toast } from "sonner";
import {
  Eye,
  EyeOff,
  BriefcaseBusiness,
  UserRound,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

export default function RegisterPage() {
  const [userType, setUserType] = useState("candidate");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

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

  // Input Change Handler
  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  // Validation
  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Full name is required.";
    } else if (formData.name.trim().length < 2) {
      newErrors.name = "Name must contain at least 2 characters.";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = "Enter a valid email address.";
    }

    if (userType === "recruiter") {
      if (!formData.companyName.trim()) {
        newErrors.companyName = "Company name is required.";
      }

      if (!formData.designation.trim()) {
        newErrors.designation = "Designation is required.";
      }
    }

    if (!formData.password) {
      newErrors.password = "Password is required.";
    } else if (formData.password.length < 8) {
      newErrors.password = "Minimum 8 characters required.";
    } else if (!/[A-Z]/.test(formData.password)) {
      newErrors.password = "Include one uppercase letter.";
    } else if (!/[a-z]/.test(formData.password)) {
      newErrors.password = "Include one lowercase letter.";
    } else if (!/[0-9]/.test(formData.password)) {
      newErrors.password = "Include one number.";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Confirm your password.";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match.";
    }

    if (!formData.terms) {
      newErrors.terms = "Please accept Terms & Conditions.";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      toast.error("Please fix the errors in the form.");
      return false;
    }

    return true;
  };

  // Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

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

      toast.success(response.data.message || "Account created successfully!");

      console.log("Registered User:", response.data.user);

      setFormData({
        name: "",
        email: "",
        companyName: "",
        designation: "",
        password: "",
        confirmPassword: "",
        terms: false,
      });

      setErrors({});
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Registration failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Common Input Styling
  const inputClass = (field) =>
    `h-9 w-full rounded-lg border ${
      errors[field] ? "border-red-500" : "border-border"
    } bg-background px-3 text-xs text-text outline-none transition placeholder:text-text-muted/60 focus:border-primary focus:ring-2 focus:ring-primary/10`;

  // Reusable Field
  const Field = ({ label, name, type = "text", placeholder, autoComplete }) => (
    <div className="min-w-0">
      <label
        htmlFor={name}
        className="mb-1.5 block text-[11px] font-semibold text-text"
      >
        {label}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        value={formData[name]}
        onChange={handleChange}
        autoComplete={autoComplete}
        aria-invalid={!!errors[name]}
        className={inputClass(name)}
      />

      {errors[name] && (
        <p className="mt-1 text-[10px] text-red-500">{errors[name]}</p>
      )}
    </div>
  );

  return (
    <main className="flex min-h-[100svh] items-center justify-center bg-background px-3 py-4 sm:px-5">
      <div className="grid w-full max-w-6xl overflow-hidden rounded-2xl border border-border bg-surface shadow-lg lg:grid-cols-[0.7fr_1.3fr]">
        {/* Left Welcome Panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-primary p-7 text-white lg:flex">
          <div className="relative z-10">
            <Link href="/" className="inline-flex items-center gap-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-xl font-extrabold text-primary">
                J
              </span>
              <span className="text-xl font-bold">JobNexa</span>
            </Link>

            <div className="mt-16">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-medium">
                <Sparkles size={13} />
                Welcome to JobNexa
              </span>

              <h1 className="mt-5 text-3xl font-bold leading-tight">
                Your Career.
                <br />
                Your Future.
                <br />
                Your Journey.
              </h1>

              <p className="mt-4 text-sm leading-6 text-white/75">
                Create your account and connect with exciting career
                opportunities and talented professionals.
              </p>
            </div>

            <div className="mt-9 space-y-4">
              {[
                "Discover exciting job opportunities",
                "Connect with leading companies",
                "Build your professional journey",
              ].map((item) => (
                <div key={item} className="flex items-center gap-2.5">
                  <CheckCircle2 size={17} className="shrink-0 text-white/90" />
                  <span className="text-xs text-white/85">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 border-t border-white/20 pt-5">
            <p className="text-sm font-semibold">
              One Platform. Endless Opportunities.
            </p>
            <p className="mt-1 text-xs text-white/65">
              Find jobs, discover talent and grow together.
            </p>
          </div>

          <div className="absolute -bottom-24 -right-20 h-72 w-72 rounded-full border-[40px] border-white/10" />
          <div className="absolute -right-12 top-24 h-44 w-44 rounded-full bg-white/10 blur-3xl" />
        </div>

        {/* Registration Form */}
        <div className="p-4 sm:p-6 lg:p-7">
          {/* Mobile Logo */}
          <div className="mb-4 lg:hidden">
            <Link href="/" className="inline-flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-lg font-extrabold text-white">
                J
              </span>
              <span className="text-lg font-bold text-text">JobNexa</span>
            </Link>
          </div>

          {/* Heading */}
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-primary">
              Get Started Today
            </p>

            <h2 className="mt-1 text-xl font-bold text-text sm:text-2xl">
              Create Your Account
            </h2>

            <p className="mt-1 text-xs text-text-muted">
              Join JobNexa and start your journey.
            </p>
          </div>

          {/* Account Type */}
          <div className="mt-4">
            <label className="mb-2 block text-[11px] font-semibold text-text">
              Register As
            </label>

            <div className="grid grid-cols-2 gap-2 rounded-xl bg-background p-1">
              <button
                type="button"
                onClick={() => {
                  setUserType("candidate");
                  setErrors({});
                }}
                className={`flex h-9 items-center justify-center gap-2 rounded-lg text-xs font-semibold transition ${
                  userType === "candidate"
                    ? "bg-primary text-white shadow-sm"
                    : "text-text-muted hover:text-text"
                }`}
              >
                <UserRound size={15} />
                Candidate
              </button>

              <button
                type="button"
                onClick={() => {
                  setUserType("recruiter");
                  setErrors({});
                }}
                className={`flex h-9 items-center justify-center gap-2 rounded-lg text-xs font-semibold transition ${
                  userType === "recruiter"
                    ? "bg-primary text-white shadow-sm"
                    : "text-text-muted hover:text-text"
                }`}
              >
                <BriefcaseBusiness size={15} />
                Recruiter
              </button>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate className="mt-4">
            <div className="grid grid-cols-1 gap-x-3 gap-y-3 sm:grid-cols-2">
              <Field
                label="Full Name"
                name="name"
                placeholder="Enter your full name"
                autoComplete="name"
              />

              <Field
                label={
                  userType === "recruiter" ? "Work Email" : "Email Address"
                }
                name="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
              />

              {/* Recruiter Fields */}
              {userType === "recruiter" && (
                <>
                  <Field
                    label="Company Name"
                    name="companyName"
                    placeholder="Enter company name"
                  />

                  <Field
                    label="Your Designation"
                    name="designation"
                    placeholder="e.g. HR Manager"
                  />
                </>
              )}

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-[11px] font-semibold text-text"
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
                    className={`${inputClass("password")} pr-10`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted transition hover:text-primary"
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>

                {errors.password && (
                  <p className="mt-1 text-[10px] text-red-500">
                    {errors.password}
                  </p>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-1.5 block text-[11px] font-semibold text-text"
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
                    className={`${inputClass("confirmPassword")} pr-10`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted transition hover:text-primary"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={15} />
                    ) : (
                      <Eye size={15} />
                    )}
                  </button>
                </div>

                {errors.confirmPassword && (
                  <p className="mt-1 text-[10px] text-red-500">
                    {errors.confirmPassword}
                  </p>
                )}
              </div>
            </div>

            {/* Terms */}
            <div className="mt-3">
              <label className="flex cursor-pointer items-start gap-2">
                <input
                  type="checkbox"
                  name="terms"
                  checked={formData.terms}
                  onChange={handleChange}
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-primary"
                />

                <span className="text-[11px] leading-5 text-text-muted">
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
                <p className="mt-1 text-[10px] text-red-500">{errors.terms}</p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary text-xs font-bold text-white shadow-sm transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating Account..." : "Create Account"}
              {!loading && <Sparkles size={14} />}
            </button>
          </form>

          {/* Login */}
          <p className="mt-4 text-center text-xs text-text-muted">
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
