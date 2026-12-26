"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axiosInstance from "@/lib/axios";
import { toast } from "sonner";
import {
  Eye,
  EyeOff,
  Sparkles,
  Upload,
  X,
  UserRound,
  CheckCircle2,
  ArrowLeft,
} from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    profileImage: null,
    password: "",
    confirmPassword: "",
    terms: false,
  });

  const [previewImage, setPreviewImage] = useState("");
  const [errors, setErrors] = useState({});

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

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Only JPG, PNG and WEBP images are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Profile image must be less than 2 MB.");
      e.target.value = "";
      return;
    }

    setFormData((prev) => ({
      ...prev,
      profileImage: file,
    }));

    setPreviewImage(URL.createObjectURL(file));

    setErrors((prev) => ({
      ...prev,
      profileImage: "",
    }));
  };

  const removeImage = () => {
    setFormData((prev) => ({
      ...prev,
      profileImage: null,
    }));

    setPreviewImage("");

    const imageInput = document.getElementById("profileImage");

    if (imageInput) {
      imageInput.value = "";
    }
  };

  const inputClass = (field) =>
    `h-10 w-full rounded-lg border ${
      errors[field] ? "border-red-500" : "border-border"
    } bg-background px-3 text-xs text-text outline-none transition placeholder:text-text-muted/60 focus:border-primary focus:ring-2 focus:ring-primary/10`;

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

    if (!formData.password) {
      newErrors.password = "Password is required.";
    } else if (formData.password.length < 8) {
      newErrors.password = "Minimum 8 characters required.";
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
      toast.error("Please complete all required fields correctly.");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setLoading(true);

      const response = await axiosInstance.post("/auth/register", {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        userType: "candidate",
      });

      toast.success(response.data.message || "Account created successfully!");

      router.push("/candidate/dashboard");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Registration failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex h-svh items-center justify-center overflow-hidden bg-background px-3 py-3 sm:px-5">
      <div className="grid h-full max-h-[650px] w-full max-w-4xl overflow-hidden rounded-2xl border border-border bg-surface shadow-lg lg:grid-cols-[0.8fr_1.2fr]">
        {/* LEFT PROFILE SECTION */}
        <div className="relative flex flex-col items-center justify-center overflow-hidden bg-primary px-5 py-5 text-white sm:px-8">
          <div className="absolute -bottom-20 -left-16 h-56 w-56 rounded-full border-[35px] border-white/10" />
          <div className="absolute -right-16 -top-16 h-52 w-52 rounded-full bg-white/10 blur-3xl" />

          <div className="relative z-10 w-full text-center">
            <Link href="/" className="mb-8 inline-flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-lg font-extrabold text-primary">
                J
              </span>
              <span className="text-lg font-bold">JobNexa</span>
            </Link>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-white/70">
                Your Profile
              </p>

              <h1 className="mt-2 text-xl font-bold sm:text-2xl">
                Add Your Photo
              </h1>

              <p className="mx-auto mt-2 max-w-[240px] text-xs leading-5 text-white/75">
                Upload your profile image to create a professional identity on
                JobNexa.
              </p>
            </div>

            {/* IMAGE PREVIEW */}
            <div className="relative mx-auto mt-7 h-36 w-36 sm:h-40 sm:w-40">
              <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border-4 border-white/30 bg-white/15 shadow-xl">
                {previewImage ? (
                  <img
                    src={previewImage}
                    alt="Profile preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserRound
                    size={65}
                    strokeWidth={1.2}
                    className="text-white/80"
                  />
                )}
              </div>

              {previewImage && (
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute bottom-1 right-1 flex h-10 w-10 items-center justify-center rounded-full border-2 border-primary bg-white text-red-500 shadow-md transition hover:bg-red-50"
                  aria-label="Remove profile image"
                >
                  <X size={15} />
                </button>
              )}

              {/* <label
                htmlFor="profileImage"
                className="absolute bottom-1 right-1 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-primary bg-white text-primary shadow-md transition hover:scale-105"
              >
                <Upload size={17} />
              </label> */}
            </div>

            {/* IMAGE UPLOAD */}
            <div className="mt-5">
              <label
                htmlFor="profileImage"
                className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-white/30 bg-white/10 px-4 text-xs font-semibold text-white transition hover:bg-white/20"
              >
                <Upload size={14} />
                {previewImage ? "Change Photo" : "Upload Photo"}
              </label>

              <input
                id="profileImage"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleImageChange}
                className="hidden"
              />

              <p className="mt-2 text-[10px] text-white/65">
                JPG, PNG or WEBP · Maximum 2 MB
              </p>

              {formData.profileImage && (
                <p className="mx-auto mt-1 max-w-[220px] truncate text-[10px] text-white/80">
                  {formData.profileImage.name}
                </p>
              )}
            </div>

            <div className="mt-8 border-t border-white/20 pt-5">
              <div className="flex items-center justify-center gap-2 text-xs font-semibold">
                <CheckCircle2 size={15} />
                Build Your Professional Identity
              </div>

              <p className="mt-2 text-[10px] text-white/65">
                Your career journey starts here.
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT REGISTRATION FORM */}
        <div className="flex min-h-0 flex-col justify-center overflow-y-auto px-5 py-5 sm:px-8 lg:px-9">
          {/* HEADING */}
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-primary">
              Candidate Registration
            </p>

            <h2 className="mt-1 text-2xl font-bold text-text">
              Create Your Account
            </h2>

            <p className="mt-1 text-xs text-text-muted">
              Enter your details to join JobNexa.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-3.5">
            {/* FULL NAME */}
            <div>
              <label
                htmlFor="name"
                className="mb-1.5 block text-xs font-semibold text-text"
              >
                Full Name <span className="text-red-500">*</span>
              </label>

              <input
                id="name"
                name="name"
                type="text"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                autoComplete="name"
                className={inputClass("name")}
              />

              {errors.name && (
                <p className="mt-1 text-[10px] text-red-500">{errors.name}</p>
              )}
            </div>

            {/* EMAIL */}
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-xs font-semibold text-text"
              >
                Email Address <span className="text-red-500">*</span>
              </label>

              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                className={inputClass("email")}
              />

              {errors.email && (
                <p className="mt-1 text-[10px] text-red-500">{errors.email}</p>
              )}
            </div>

            {/* PASSWORD */}
            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-xs font-semibold text-text"
              >
                Password <span className="text-red-500">*</span>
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
                  className={`${inputClass("password")} pr-10`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-primary"
                  aria-label="Toggle password visibility"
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

            {/* CONFIRM PASSWORD */}
            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-1.5 block text-xs font-semibold text-text"
              >
                Confirm Password <span className="text-red-500">*</span>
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
                  className={`${inputClass("confirmPassword")} pr-10`}
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-primary"
                  aria-label="Toggle confirm password visibility"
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

            {/* TERMS */}
            <div>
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

            {/* REGISTER BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 text-xs font-bold text-white shadow-sm transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating Account..." : "Create Account"}
              {!loading && <Sparkles size={14} />}
            </button>
          </form>

          {/* LOGIN LINK */}
          <p className="mt-4 text-center text-xs text-text-muted">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-bold text-primary hover:underline"
            >
              Sign In
            </Link>
          </p>

          <p className="mt-2 text-center text-[10px] text-text-muted">
            Your information is safe and secure with JobNexa.
          </p>
        </div>
      </div>
    </main>
  );
}
