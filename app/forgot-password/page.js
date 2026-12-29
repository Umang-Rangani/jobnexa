"use client";

import Link from "next/link";
import { useState } from "react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("Email address is required.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    console.log("Password reset requested for:", email);

    setSuccess(
      "Email validation successful! Password reset backend integration is pending.",
    );
  };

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
        <div>
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-light text-primary">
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
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m3 7 9 6 9-6" />
            </svg>
          </div>

          <h1 className="text-xl font-bold text-text">Forgot Password?</h1>

          <p className="mt-2 text-xs leading-5 text-text-muted">
            No worries! Enter your registered email address and we&apos;ll help you
            reset your password.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-xs font-semibold text-text"
            >
              Email Address
            </label>

            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
                setSuccess("");
              }}
              autoComplete="email"
              aria-invalid={!!error}
              className={`w-full rounded-lg border ${
                error ? "border-red-500" : "border-border"
              } bg-background px-3 py-2.5 text-sm text-text outline-none transition placeholder:text-text-muted/70 focus:border-primary`}
            />

            {error && (
              <p className="mt-1 text-[11px] text-red-500" role="alert">
                {error}
              </p>
            )}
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
            Send Reset Link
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
