"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  UserRound,
  Camera,
  Upload,
  FileText,
  Save,
  RotateCcw,
  Info,
  Lightbulb,
  CheckCircle2,
  X,
  Mail,
  ShieldCheck,
} from "lucide-react";

import axiosInstance from "@/lib/axios";
import { toast } from "sonner";

import CandidateHeader from "@/components/layout/CandidateHeader";
import Breadcrumb from "@/components/common/Breadcrumb";
import LoadingSpinner from "@/components/common/LoadingSpinner";

const initialFormData = {
  phone: "",
  location: "",
  dateOfBirth: "",
  gender: "",
  professionalTitle: "",
  experience: "",
  skills: "",
  resume: "",
  summary: "",
};

export default function CandidateEditProfile() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState(initialFormData);
  const [savedFormData, setSavedFormData] = useState(initialFormData);

  const [profileImage, setProfileImage] = useState("");
  const [savedProfileImage, setSavedProfileImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);

  const [showEmailChangeModal, setShowEmailChangeModal] = useState(false);
  const [showEmailVerifyModal, setShowEmailVerifyModal] = useState(false);
  const [emailVerifyStep, setEmailVerifyStep] = useState("email");
  const [verificationOtp, setVerificationOtp] = useState("");
  const [verificationLoading, setVerificationLoading] = useState(false);
  const [emailChangeStep, setEmailChangeStep] = useState("old");
  const [emailOtp, setEmailOtp] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [emailLoading, setEmailLoading] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await axiosInstance.get("/candidate/profile");

        const userData = response.data.user;
        const profile = response.data.profile;

        setUser(userData);

        const data = {
          phone: profile?.phone || "",
          location: profile?.location || "",
          dateOfBirth: profile?.dateOfBirth
            ? new Date(profile.dateOfBirth).toISOString().split("T")[0]
            : "",
          gender: profile?.gender || "",
          professionalTitle: profile?.professionalTitle || "",
          experience: profile?.experience || "",
          skills: profile?.skills?.join(", ") || "",
          resume: profile?.resume || "",
          summary: profile?.summary || "",
        };

        setFormData(data);
        setSavedFormData(data);

        setProfileImage(userData.profileImage || "");
        setSavedProfileImage(userData.profileImage || "");
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to load profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  useEffect(() => {
    if (showEmailChangeModal || showEmailVerifyModal) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [showEmailChangeModal, showEmailVerifyModal]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const formDataUpload = new FormData();
    formDataUpload.append("image", file);

    setUploadingImage(true);

    try {
      const response = await axiosInstance.post(
        "/candidate/profile/upload-image",
        formDataUpload,
      );

      setProfileImage(response.data.profileImage);
      toast.success("Profile image uploaded successfully.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Image upload failed.");
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const formDataUpload = new FormData();
    formDataUpload.append("resume", file);

    setUploadingResume(true);

    try {
      const response = await axiosInstance.post(
        "/candidate/profile/upload-resume",
        formDataUpload,
      );

      setFormData((prev) => ({
        ...prev,
        resume: response.data.resume,
      }));

      toast.success("Resume uploaded successfully.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Resume upload failed.");
    } finally {
      setUploadingResume(false);
      e.target.value = "";
    }
  };

  const handleReset = () => {
    setFormData(savedFormData);
    setProfileImage(savedProfileImage);
    toast.info("Changes have been reset.");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);

    try {
      const payload = {
        ...formData,
        skills: formData.skills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
      };

      const response = await axiosInstance.post("/candidate/profile", payload);

      setSavedFormData(formData);

      toast.success(response.data.message || "Profile saved successfully.");

      router.push("/candidate/profile");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  };

  // Send OTP for first-time email verification
  const handleSendVerificationOtp = async () => {
    setVerificationLoading(true);

    try {
      const response = await axiosInstance.post("/auth/send-verification-otp");

      toast.success(
        response.data.message || "Verification code sent successfully.",
      );

      setVerificationOtp("");
      setEmailVerifyStep("verify");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to send verification code.",
      );
    } finally {
      setVerificationLoading(false);
    }
  };

  // Verify current email
  const handleVerifyEmailOtp = async () => {
    if (!/^\d{6}$/.test(verificationOtp)) {
      toast.error("Please enter a valid 6-digit OTP.");
      return;
    }

    setVerificationLoading(true);

    try {
      const response = await axiosInstance.post("/auth/verify-email", {
        otp: verificationOtp,
      });

      toast.success(response.data.message || "Email verified successfully.");

      setUser((prev) => (prev ? { ...prev, isEmailVerified: true } : prev));

      setEmailVerifyStep("verified");
      setVerificationOtp("");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Email verification failed.",
      );
    } finally {
      setVerificationLoading(false);
    }
  };

  const handleSendOldEmailOtp = async () => {
    setEmailLoading(true);

    try {
      const response = await axiosInstance.post(
        "/candidate/settings/email/send-old-otp",
      );

      toast.success(
        response.data.message ||
          "Verification code sent to your current email.",
      );

      setEmailOtp("");
      setEmailChangeStep("verify-old");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to send verification code.",
      );
    } finally {
      setEmailLoading(false);
    }
  };

  const handleVerifyOldEmailOtp = async () => {
    if (emailOtp.length !== 6) {
      toast.error("Please enter the 6-digit OTP.");
      return;
    }

    setEmailLoading(true);

    try {
      const response = await axiosInstance.post(
        "/candidate/settings/email/verify-old-otp",
        { otp: emailOtp },
      );

      toast.success(
        response.data.message || "Current email verified successfully.",
      );

      setEmailOtp("");
      setEmailChangeStep("new");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Invalid verification code.",
      );
    } finally {
      setEmailLoading(false);
    }
  };

  const handleSendNewEmailOtp = async () => {
    setEmailLoading(true);

    try {
      const response = await axiosInstance.post(
        "/candidate/settings/email/send-new-otp",
        { newEmail },
      );

      toast.success(response.data.message || "OTP sent to your new email.");

      setEmailOtp("");
      setEmailChangeStep("verify");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to send OTP.");
    } finally {
      setEmailLoading(false);
    }
  };

  const handleVerifyNewEmailOtp = async () => {
    if (emailOtp.length !== 6) {
      toast.error("Please enter the 6-digit OTP.");
      return;
    }

    setEmailLoading(true);

    try {
      const response = await axiosInstance.post(
        "/candidate/settings/email/verify-new-otp",
        { otp: emailOtp },
      );

      toast.success(
        response.data.message || "New email verified successfully.",
      );

      setEmailOtp("");
      setEmailChangeStep("confirm");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Invalid verification code.",
      );
    } finally {
      setEmailLoading(false);
    }
  };
  const handleChangeEmail = async () => {
    setEmailLoading(true);

    try {
      const response = await axiosInstance.post(
        "/candidate/settings/email/change-email",
      );

      toast.success(
        response.data.message || "Email address changed successfully.",
      );

      setShowEmailChangeModal(false);
      setEmailChangeStep("old");
      setEmailOtp("");
      setNewEmail("");

      router.push("/login");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to change email address.",
      );
    } finally {
      setEmailLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-text outline-none transition focus:border-primary";

  const labelClass = "mb-1.5 block text-xs font-semibold text-text";

  return (
    <>
      <CandidateHeader userName={user?.name || "Candidate"} />

      {loading ? (
        <LoadingSpinner message="Loading profile..." />
      ) : (
        <main className="min-h-screen bg-background">
          <section className="w-full px-3 py-5 sm:px-6 lg:px-8">
            <div className="mb-5">
              <h1 className="text-xl font-bold text-text">Edit Profile</h1>

              <div className="mt-3">
                <Breadcrumb
                  items={[
                    { label: "Dashboard", href: "/candidate/dashboard" },
                    { label: "My Profile", href: "/candidate/profile" },
                    { label: "Edit Profile" },
                  ]}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_400px]">
              {/* Main Form */}
              <div className="rounded-xl border border-border bg-surface">
                <form onSubmit={handleSubmit} className="space-y-5 p-5">
                  {/* Profile Image */}
                  <div>
                    <h2 className="mb-3 text-sm font-bold text-text">
                      Profile Photo
                    </h2>

                    <div className="flex flex-wrap items-center gap-4">
                      <div className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border border-border bg-background">
                        {profileImage ? (
                          <Image
                            src={profileImage}
                            alt="Profile"
                            fill
                            sizes="80px"
                            className="object-cover"
                          />
                        ) : (
                          <UserRound size={34} className="text-text-muted" />
                        )}
                      </div>

                      <div>
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-text transition hover:bg-background">
                          <Camera size={15} />
                          {uploadingImage ? "Uploading..." : "Change Photo"}
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            className="hidden"
                            onChange={handleImageUpload}
                            disabled={uploadingImage}
                          />
                        </label>

                        <p className="mt-2 text-xs text-text-muted">
                          PNG, JPG or WEBP. Maximum 2 MB.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-border" />

                  {/* Personal Information */}
                  <div>
                    <h2 className="mb-4 text-sm font-bold text-text">
                      Personal Information
                    </h2>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>Full Name</label>
                        <input
                          value={user?.name || ""}
                          readOnly
                          className={`${inputClass} cursor-not-allowed opacity-70`}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Phone Number</label>
                        <input
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          placeholder="Enter phone number"
                          className={inputClass}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className={labelClass}>Email Address</label>

                        <div className="rounded-xl border border-border bg-background p-3.5 sm:p-4">
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                                <Mail size={19} />
                              </div>

                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-text">
                                  {user?.email || "No email available"}
                                </p>

                                <div className="mt-1 flex items-center gap-1.5">
                                  <ShieldCheck
                                    size={13}
                                    className="text-emerald-600"
                                  />
                                  <span className="text-[11px] font-medium text-emerald-600">
                                    {user?.isEmailVerified
                                      ? "Verified Email"
                                      : "Not Verified"}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {!user?.isEmailVerified ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setVerificationOtp("");
                                  setShowEmailVerifyModal(true);
                                }}
                                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-primary/30 bg-primary-light px-3.5 py-2.5 text-xs font-semibold text-primary transition hover:border-primary hover:bg-primary hover:text-white"
                              >
                                <ShieldCheck size={14} />
                                Verify Email
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setEmailChangeStep("old");
                                  setEmailOtp("");
                                  setNewEmail("");
                                  setShowEmailChangeModal(true);
                                }}
                                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-primary/30 bg-primary-light px-3.5 py-2.5 text-xs font-semibold text-primary transition hover:border-primary hover:bg-primary hover:text-white"
                              >
                                <Mail size={14} />
                                Change Email
                              </button>
                            )}
                          </div>
                        </div>

                        <p className="mt-1.5 text-[11px] text-text-muted">
                          Your email address is used for account access and
                          important notifications.
                        </p>
                      </div>

                      <div>
                        <label className={labelClass}>Location</label>
                        <input
                          name="location"
                          value={formData.location}
                          onChange={handleChange}
                          placeholder="City, State, Country"
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Date of Birth</label>
                        <input
                          type="date"
                          name="dateOfBirth"
                          value={formData.dateOfBirth}
                          onChange={handleChange}
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Gender</label>
                        <select
                          name="gender"
                          value={formData.gender}
                          onChange={handleChange}
                          className={inputClass}
                        >
                          <option value="">Select Gender</option>
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-border" />

                  {/* Professional Information */}
                  <div>
                    <h2 className="mb-4 text-sm font-bold text-text">
                      Professional Information
                    </h2>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>Professional Title</label>
                        <input
                          name="professionalTitle"
                          value={formData.professionalTitle}
                          onChange={handleChange}
                          placeholder="e.g. Frontend Developer"
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Experience</label>
                        <select
                          name="experience"
                          value={formData.experience}
                          onChange={handleChange}
                          className={inputClass}
                        >
                          <option value="">Select Experience</option>
                          <option value="Fresher">Fresher</option>
                          <option value="Less than 1 year">
                            Less than 1 year
                          </option>
                          <option value="1-2 years">1-2 years</option>
                          <option value="2-5 years">2-5 years</option>
                          <option value="5-10 years">5-10 years</option>
                          <option value="10+ years">10+ years</option>
                        </select>
                      </div>

                      <div className="sm:col-span-2">
                        <label className={labelClass}>Skills</label>
                        <input
                          name="skills"
                          value={formData.skills}
                          onChange={handleChange}
                          placeholder="React, Next.js, Node.js, MongoDB"
                          className={inputClass}
                        />
                        <p className="mt-1.5 text-xs text-text-muted">
                          Separate multiple skills with commas.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-border" />

                  {/* Resume */}
                  <div>
                    <h2 className="mb-3 text-sm font-bold text-text">
                      Resume / CV
                    </h2>

                    <div className="flex flex-wrap items-center gap-3">
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border px-3 py-2.5 text-xs font-semibold text-text transition hover:bg-background">
                        <Upload size={15} />
                        {uploadingResume ? "Uploading..." : "Upload Resume"}
                        <input
                          type="file"
                          accept="application/pdf"
                          className="hidden"
                          onChange={handleResumeUpload}
                          disabled={uploadingResume}
                        />
                      </label>

                      {formData.resume && (
                        <div className="flex items-center gap-2 rounded-lg bg-background px-3 py-2">
                          <FileText size={17} className="text-primary" />
                          <a
                            href={formData.resume}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="max-w-40 truncate text-xs font-semibold text-primary hover:underline"
                          >
                            View Uploaded Resume
                          </a>
                          <button
                            type="button"
                            onClick={() =>
                              setFormData((prev) => ({
                                ...prev,
                                resume: "",
                              }))
                            }
                            className="text-text-muted hover:text-red-500"
                            title="Remove resume"
                          >
                            <X size={15} />
                          </button>
                        </div>
                      )}
                    </div>

                    <p className="mt-2 text-xs text-text-muted">
                      PDF only. Maximum file size 5 MB.
                    </p>
                  </div>

                  <div className="border-t border-border" />

                  {/* About */}
                  <div>
                    <label className={labelClass}>
                      About Me / Professional Summary
                    </label>
                    <textarea
                      name="summary"
                      value={formData.summary}
                      onChange={handleChange}
                      rows={5}
                      placeholder="Write a short summary about yourself, your experience and career goals..."
                      className={`${inputClass} resize-y`}
                    />
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap justify-end gap-3 border-t border-border pt-4">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-xs font-semibold text-text transition hover:bg-background"
                    >
                      <RotateCcw size={15} />
                      Reset
                    </button>

                    <button
                      type="submit"
                      disabled={saving || uploadingImage || uploadingResume}
                      className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Save size={15} />
                      {saving ? "Saving..." : "Save Profile"}
                    </button>
                  </div>
                </form>
              </div>

              {/* Right Information Panel */}
              <aside className="space-y-5">
                <div className="rounded-xl border border-border bg-surface p-5">
                  <div className="mb-3 flex items-center gap-2">
                    <Info size={18} className="text-primary" />
                    <h3 className="text-sm font-bold text-text">
                      Profile Information
                    </h3>
                  </div>

                  <p className="text-xs leading-6 text-text-muted">
                    Keep your candidate profile updated so recruiters can
                    understand your skills, experience and career goals.
                  </p>

                  <div className="mt-4 space-y-3">
                    {[
                      "Use a professional profile photo.",
                      "Add your latest skills and experience.",
                      "Upload an updated PDF resume.",
                      "Write a clear professional summary.",
                    ].map((tip) => (
                      <div key={tip} className="flex items-start gap-2">
                        <CheckCircle2
                          size={15}
                          className="mt-0.5 shrink-0 text-primary"
                        />
                        <p className="text-xs text-text-muted">{tip}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-surface p-5">
                  <div className="mb-3 flex items-center gap-2">
                    <Lightbulb size={18} className="text-primary" />
                    <h3 className="text-sm font-bold text-text">
                      Profile Tips
                    </h3>
                  </div>

                  <p className="text-xs leading-6 text-text-muted">
                    A complete profile helps recruiters evaluate your
                    qualifications and find relevant opportunities.
                  </p>
                </div>
              </aside>
            </div>
          </section>

          {showEmailVerifyModal && (
            <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 px-3 py-5 backdrop-blur-[3px]">
              <div className="relative w-full max-w-md rounded-2xl border border-border bg-surface shadow-2xl">
                <button
                  type="button"
                  onClick={() => {
                    setShowEmailVerifyModal(false);
                    setVerificationOtp("");
                  }}
                  className="absolute right-4 top-4 rounded-lg p-2 text-text-muted transition hover:bg-background hover:text-text"
                >
                  <X size={19} />
                </button>

                <div className="border-b border-border p-5">
                  <div className="flex items-center gap-3 pr-8">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-light text-primary">
                      <ShieldCheck size={22} />
                    </div>

                    <div>
                      <h2 className="text-base font-bold text-text">
                        Verify Email Address
                      </h2>
                      <p className="mt-1 text-xs text-text-muted">
                        Verify your registered email to secure your account.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-5">
                  <div className="rounded-xl border border-border bg-background p-3">
                    <p className="text-xs text-text-muted">Registered Email</p>
                    <p className="mt-1 break-all text-sm font-semibold text-text">
                      {user?.email}
                    </p>
                  </div>

                  <p className="mt-4 text-xs leading-5 text-text-muted">
                    We will send a 6-digit verification code to your registered
                    email address.
                  </p>

                  <button
                    type="button"
                    onClick={handleSendVerificationOtp}
                    disabled={verificationLoading}
                    className="mt-5 w-full rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {verificationLoading
                      ? "Sending OTP..."
                      : "Send Verification Code"}
                  </button>

                  <div className="mt-5 border-t border-border pt-5">
                    <label className="mb-2 block text-xs font-semibold text-text">
                      Enter 6-Digit Verification Code
                    </label>

                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={verificationOtp}
                      onChange={(e) =>
                        setVerificationOtp(
                          e.target.value.replace(/\D/g, "").slice(0, 6),
                        )
                      }
                      placeholder="Enter OTP"
                      className={`${inputClass} text-center text-lg font-bold tracking-[0.4em]`}
                    />

                    <button
                      type="button"
                      onClick={handleVerifyEmailOtp}
                      disabled={
                        verificationOtp.length !== 6 || verificationLoading
                      }
                      className="mt-3 w-full rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {verificationLoading ? "Verifying..." : "Verify Email"}
                    </button>
                  </div>
                </div>

                <div className="border-t border-border px-5 py-3">
                  <p className="text-center text-[10px] text-text-muted">
                    <ShieldCheck
                      size={12}
                      className="mr-1 inline text-emerald-600"
                    />
                    Your email verification is protected.
                  </p>
                </div>
              </div>
            </div>
          )}

          {showEmailChangeModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-3 py-5 backdrop-blur-[3px]">
              <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-surface shadow-2xl">
                {/* Header */}
                <div className="border-b border-border p-5 sm:p-6">
                  <button
                    type="button"
                    onClick={() => {
                      setShowEmailChangeModal(false);
                      setEmailChangeStep("old");
                      setEmailOtp("");
                      setNewEmail("");
                    }}
                    className="absolute right-5 top-5 rounded-lg p-2 text-text-muted transition hover:bg-background hover:text-text"
                  >
                    <X size={19} />
                  </button>

                  <div className="flex items-center gap-3 pr-8">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                      <Mail size={21} />
                    </div>

                    <div>
                      <h2 className="text-base font-bold text-text">
                        Change Email Address
                      </h2>
                      <p className="mt-1 text-xs text-text-muted">
                        Securely update your registered email.
                      </p>
                    </div>
                  </div>

                  {/* Progress */}
                  <div className="mt-6 grid grid-cols-5 gap-2">
                    {[
                      { key: "old", label: "Current" },
                      { key: "verify-old", label: "Verify Current" },
                      { key: "new", label: "New Email" },
                      { key: "verify", label: "Verify New" },
                      { key: "confirm", label: "Confirm" },
                    ].map((step, index) => {
                      const steps = [
                        "old",
                        "verify-old",
                        "new",
                        "verify",
                        "confirm",
                      ];

                      const activeIndex = steps.indexOf(emailChangeStep);
                      const completed = index < activeIndex;
                      const active = index === activeIndex;

                      return (
                        <div key={step.key}>
                          <div
                            className={`h-1.5 rounded-full ${
                              completed || active ? "bg-primary" : "bg-border"
                            }`}
                          />
                          <p
                            className={`mt-2 text-center text-[10px] font-semibold ${
                              active || completed
                                ? "text-primary"
                                : "text-text-muted"
                            }`}
                          >
                            {step.label}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Body */}
                <div className="p-5 sm:p-6">
                  {emailChangeStep === "old" && (
                    <div>
                      <div className="mb-5 rounded-xl border border-border bg-background p-4">
                        <p className="text-xs text-text-muted">
                          Current Email Address
                        </p>
                        <p className="mt-1 break-all text-sm font-semibold text-text">
                          {user?.email}
                        </p>
                      </div>

                      <h3 className="text-sm font-bold text-text">
                        Verify your current email
                      </h3>
                      <p className="mt-2 text-xs leading-5 text-text-muted">
                        We will send a 6-digit verification code to your current
                        registered email address.
                      </p>

                      <button
                        type="button"
                        onClick={handleSendOldEmailOtp}
                        disabled={emailLoading}
                        className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <Mail size={16} />
                        {emailLoading
                          ? "Sending OTP..."
                          : "Send Verification Code"}
                      </button>
                    </div>
                  )}

                  {emailChangeStep === "verify-old" && (
                    <div>
                      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary-light text-primary">
                        <ShieldCheck size={27} />
                      </div>

                      <h3 className="text-center text-sm font-bold text-text">
                        Verify Your Current Email
                      </h3>

                      <p className="mt-2 text-center text-xs text-text-muted">
                        Enter the 6-digit code sent to
                      </p>

                      <p className="mt-1 break-all text-center text-sm font-semibold text-text">
                        {user?.email}
                      </p>

                      <label className="mb-2 mt-6 block text-xs font-semibold text-text">
                        Verification Code
                      </label>

                      <div className="flex justify-center gap-2 sm:gap-3">
                        {Array.from({ length: 6 }).map((_, index) => (
                          <input
                            key={index}
                            type="text"
                            inputMode="numeric"
                            maxLength={1}
                            value={emailOtp[index] || ""}
                            onChange={(e) => {
                              const digit = e.target.value
                                .replace(/\D/g, "")
                                .slice(-1);
                              const updatedOtp = emailOtp.split("");

                              updatedOtp[index] = digit;
                              setEmailOtp(updatedOtp.join("").slice(0, 6));

                              if (digit) {
                                e.target.nextElementSibling?.focus();
                              }
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Backspace" && !emailOtp[index]) {
                                e.target.previousElementSibling?.focus();
                              }
                            }}
                            className="h-12 w-11 rounded-lg border border-border bg-background text-center text-lg font-bold text-text outline-none focus:border-primary sm:h-14 sm:w-12"
                          />
                        ))}
                      </div>

                      <button
                        type="button"
                        disabled={emailOtp.length !== 6 || emailLoading}
                        onClick={handleVerifyOldEmailOtp}
                        className="mt-5 w-full rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {emailLoading ? "Verifying..." : "Verify Current Email"}
                      </button>
                    </div>
                  )}

                  {emailChangeStep === "new" && (
                    <div>
                      <h3 className="text-sm font-bold text-text">
                        Enter your new email address
                      </h3>
                      <p className="mt-2 text-xs leading-5 text-text-muted">
                        Enter the email address you want to use for your JobNexa
                        account.
                      </p>

                      <label className="mb-1.5 mt-5 block text-xs font-semibold text-text">
                        New Email Address
                      </label>
                      <div className="relative">
                        <Mail
                          size={17}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
                        />
                        <input
                          type="email"
                          value={newEmail}
                          onChange={(e) => setNewEmail(e.target.value)}
                          placeholder="Enter new email address"
                          className={`${inputClass} pl-10`}
                        />
                      </div>

                      <button
                        type="button"
                        disabled={
                          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail.trim()) ||
                          newEmail.trim().toLowerCase() ===
                            user?.email?.toLowerCase() ||
                          emailLoading
                        }
                        onClick={handleSendNewEmailOtp}
                        className="mt-5 w-full rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {emailLoading ? "Sending OTP..." : "Continue"}
                      </button>
                    </div>
                  )}

                  {emailChangeStep === "verify" && (
                    <div>
                      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary-light text-primary">
                        <ShieldCheck size={27} />
                      </div>

                      <h3 className="text-center text-sm font-bold text-text">
                        Verify Your New Email
                      </h3>
                      <p className="mt-2 text-center text-xs leading-5 text-text-muted">
                        Enter the 6-digit code sent to
                      </p>
                      <p className="mt-1 break-all text-center text-sm font-semibold text-text">
                        {newEmail || "your new email address"}
                      </p>

                      <label className="mb-2 mt-6 block text-xs font-semibold text-text">
                        Verification Code
                      </label>

                      <div className="mt-2 flex justify-center gap-2 sm:gap-3">
                        {Array.from({ length: 6 }).map((_, index) => (
                          <input
                            key={index}
                            type="text"
                            inputMode="numeric"
                            maxLength={1}
                            value={emailOtp[index] || ""}
                            onPaste={(e) => {
                              e.preventDefault();

                              const pastedOtp = e.clipboardData
                                .getData("text")
                                .replace(/\D/g, "")
                                .slice(0, 6);

                              setEmailOtp(pastedOtp);

                              const inputs =
                                e.currentTarget.parentElement.querySelectorAll(
                                  "input",
                                );

                              inputs[Math.min(pastedOtp.length, 5)]?.focus();
                            }}
                            onChange={(e) => {
                              const digit = e.target.value.replace(/\D/g, "");

                              const updatedOtp = emailOtp.split("");
                              updatedOtp[index] = digit;
                              setEmailOtp(updatedOtp.join("").slice(0, 6));

                              if (digit) {
                                e.target.nextElementSibling?.focus();
                              }
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Backspace" && !emailOtp[index]) {
                                e.target.previousElementSibling?.focus();
                              }
                            }}
                            className="h-12 w-11 rounded-lg border border-border bg-background text-center text-lg font-bold text-text outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 sm:h-14 sm:w-12"
                          />
                        ))}
                      </div>

                      <p className="mt-3 text-center text-xs text-text-muted">
                        Didn't receive the code?{" "}
                        <button
                          type="button"
                          disabled
                          className="font-semibold text-primary opacity-60"
                        >
                          Resend OTP
                        </button>
                      </p>

                      <button
                        type="button"
                        disabled={emailOtp.length !== 6 || emailLoading}
                        onClick={handleVerifyNewEmailOtp}
                        className="mt-5 w-full rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {emailLoading ? "Verifying..." : "Verify Email"}
                      </button>
                    </div>
                  )}

                  {emailChangeStep === "confirm" && (
                    <div>
                      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                        <CheckCircle2 size={28} />
                      </div>

                      <h3 className="text-center text-sm font-bold text-text">
                        Confirm Email Change
                      </h3>
                      <p className="mt-2 text-center text-xs leading-5 text-text-muted">
                        Both email addresses are ready for verification
                        confirmation.
                      </p>

                      <div className="mt-5 space-y-3 rounded-xl border border-border bg-background p-4">
                        <div>
                          <p className="text-[11px] text-text-muted">
                            Current Email
                          </p>
                          <p className="mt-1 break-all text-xs font-semibold text-text">
                            {user?.email}
                          </p>
                        </div>

                        <div className="border-t border-border" />

                        <div>
                          <p className="text-[11px] text-text-muted">
                            New Email
                          </p>
                          <p className="mt-1 break-all text-xs font-semibold text-primary">
                            {newEmail}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleChangeEmail}
                        disabled={emailLoading}
                        className="mt-5 w-full rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {emailLoading
                          ? "Changing Email..."
                          : "Confirm & Change Email"}
                      </button>
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="border-t border-border px-5 py-3 sm:px-6">
                  <p className="text-center text-[10px] text-text-muted">
                    <ShieldCheck
                      size={12}
                      className="mr-1 inline text-emerald-600"
                    />
                    Your account security is our priority.
                  </p>
                </div>
              </div>
            </div>
          )}
        </main>
      )}
    </>
  );
}
