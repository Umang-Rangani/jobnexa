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

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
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
                        <label className={labelClass}>Email Address</label>
                        <input
                          value={user?.email || ""}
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
        </main>
      )}
    </>
  );
}
