"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import axiosInstance from "@/lib/axios";

export default function RecruiterCompanyPage() {
  const initialFormData = {
    companyName: "",
    industry: "",
    website: "",
    companySize: "",
    location: "",
    foundedYear: "",
    email: "",
    phone: "",
    description: "",
    logo: "",
  };

  const [formData, setFormData] = useState(initialFormData);
  const [success, setSuccess] = useState("");
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // upload 1.
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [logoError, setLogoError] = useState("");

  // Load Company Profile
  useEffect(() => {
    const fetchCompany = async () => {
      try {
        const response = await axiosInstance.get("/recruiter/company");

        if (response.data.company) {
          setFormData({
            ...initialFormData,
            ...response.data.company,
            foundedYear: response.data.company.foundedYear || "",
          });
        }
      } catch (error) {
        setApiError(
          error.response?.data?.message || "Failed to load company profile.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCompany();
  }, []);

  // Handle Input Changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setSuccess("");
    setApiError("");
  };

  const handleLogoUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setLogoError("");
    setSuccess("");

    const uploadData = new FormData();
    uploadData.append("logo", file);

    try {
      setUploadingLogo(true);

      const response = await axiosInstance.post(
        "/recruiter/company/logo",
        uploadData,
      );

      setFormData((prev) => ({
        ...prev,
        logo: response.data.logo,
      }));

      setSuccess("Company logo uploaded successfully!");
    } catch (error) {
      setLogoError(error.response?.data?.message || "Logo upload failed.");
    } finally {
      setUploadingLogo(false);
      event.target.value = "";
    }
  };

  // Save Company Profile
  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setSuccess("");
    setApiError("");

    try {
      const response = await axiosInstance.post("/recruiter/company", formData);

      setFormData({
        ...initialFormData,
        ...response.data.company,
        foundedYear: response.data.company.foundedYear || "",
      });

      setSuccess(response.data.message);
    } catch (error) {
      setApiError(
        error.response?.data?.message || "Failed to save company profile.",
      );
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-text outline-none transition focus:border-primary";

  const labelClass = "mb-1.5 block text-xs font-semibold text-text";

  return (
    <main className="min-h-screen bg-background">
      {/* Page Header */}
      <section className="border-b border-border bg-surface px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-primary">RECRUITER PANEL</p>

            <h1 className="mt-1 text-xl font-bold text-text">
              Company Profile
            </h1>

            <p className="mt-1 text-xs text-text-muted">
              Manage your company information and public profile.
            </p>
          </div>

          <Link
            href="/recruiter/dashboard"
            className="rounded-lg border border-border px-4 py-2.5 text-xs font-semibold text-text transition hover:bg-background"
          >
            ← Dashboard
          </Link>
        </div>
      </section>

      {/* Form Content */}
      <section className="w-full px-3 py-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
          {/* Company Form */}
          <div className="rounded-xl border border-border bg-surface">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-sm font-bold text-text">
                Company Information
              </h2>

              <p className="mt-1 text-xs text-text-muted">
                Enter your company details below.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5">
              {apiError && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                  {apiError}
                </div>
              )}

              {/* Logo */}
              <div>
                <label className={labelClass}>Company Logo</label>

                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-xl border border-border bg-background">
                    {formData.logo ? (
                      <img
                        src={formData.logo}
                        alt="Company Logo"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="text-2xl">🏢</span>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="companyLogo"
                      className={`inline-flex cursor-pointer rounded-lg border border-border px-3 py-2 text-xs font-semibold text-text hover:bg-background ${
                        uploadingLogo ? "pointer-events-none opacity-60" : ""
                      }`}
                    >
                      {uploadingLogo ? "Uploading..." : "Upload Logo"}
                    </label>

                    <input
                      id="companyLogo"
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={handleLogoUpload}
                      disabled={uploadingLogo}
                    />

                    <p className="mt-2 text-[10px] text-text-muted">
                      PNG, JPG or WEBP. Maximum size 2 MB.
                    </p>

                    {logoError && (
                      <p className="mt-2 text-xs text-red-500">{logoError}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Company Name */}
                <div>
                  <label className={labelClass}>Company Name *</label>
                  <input
                    name="companyName"
                    value={formData.companyName}
                    onChange={handleChange}
                    placeholder="Enter company name"
                    className={inputClass}
                    required
                  />
                </div>

                {/* Industry */}
                <div>
                  <label className={labelClass}>Industry *</label>
                  <select
                    name="industry"
                    value={formData.industry}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  >
                    <option value="">Select industry</option>
                    <option value="IT & Software">IT & Software</option>
                    <option value="Banking & Finance">Banking & Finance</option>
                    <option value="Education">Education</option>
                    <option value="Healthcare">Healthcare</option>
                    <option value="Manufacturing">Manufacturing</option>
                    <option value="E-commerce">E-commerce</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                {/* Website */}
                <div>
                  <label className={labelClass}>Company Website</label>
                  <input
                    type="url"
                    name="website"
                    value={formData.website}
                    onChange={handleChange}
                    placeholder="https://example.com"
                    className={inputClass}
                  />
                </div>

                {/* Company Size */}
                <div>
                  <label className={labelClass}>Company Size *</label>
                  <select
                    name="companySize"
                    value={formData.companySize}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  >
                    <option value="">Select company size</option>
                    <option value="1-10">1-10 Employees</option>
                    <option value="11-50">11-50 Employees</option>
                    <option value="51-200">51-200 Employees</option>
                    <option value="201-500">201-500 Employees</option>
                    <option value="501-1000">501-1000 Employees</option>
                    <option value="1000+">1000+ Employees</option>
                  </select>
                </div>

                {/* Location */}
                <div>
                  <label className={labelClass}>Company Location *</label>
                  <input
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="Ahmedabad, India"
                    className={inputClass}
                    required
                  />
                </div>

                {/* Founded Year */}
                <div>
                  <label className={labelClass}>Founded Year</label>
                  <input
                    type="number"
                    name="foundedYear"
                    value={formData.foundedYear}
                    onChange={handleChange}
                    placeholder="2020"
                    min="1800"
                    max="2100"
                    className={inputClass}
                  />
                </div>

                {/* Email */}
                <div>
                  <label className={labelClass}>Contact Email *</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="hr@company.com"
                    className={inputClass}
                    required
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className={labelClass}>Contact Phone *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+91 98765 43210"
                    className={inputClass}
                    required
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className={labelClass}>Company Description *</label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={5}
                  placeholder="Tell candidates about your company, culture and work environment..."
                  className={`${inputClass} resize-y`}
                  required
                />
              </div>

              {/* Success Message */}
              {success && (
                <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-xs text-green-700">
                  {success}
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap justify-end gap-3 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setFormData(initialFormData);
                    setSuccess("");
                    setApiError("");
                  }}
                  className="rounded-lg border border-border px-5 py-2.5 text-xs font-semibold text-text hover:bg-background"
                >
                  Reset
                </button>

                <button
                  type="submit"
                  disabled={saving || loading}
                  className="rounded-lg bg-primary px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : loading
                      ? "Loading..."
                      : "Save Company Profile"}
                </button>
              </div>
            </form>
          </div>

          {/* Right Information Panel */}
          <aside className="space-y-4">
            <div className="rounded-xl border border-border bg-surface p-5">
              <div className="text-3xl">🏢</div>

              <h3 className="mt-3 text-sm font-bold text-text">
                Build Your Company Profile
              </h3>

              <p className="mt-2 text-xs leading-5 text-text-muted">
                A complete company profile helps candidates understand your
                organization and builds trust.
              </p>
            </div>

            <div className="rounded-xl border border-border bg-surface p-5">
              <h3 className="text-sm font-bold text-text">Profile Tips</h3>

              <ul className="mt-3 space-y-3 text-xs text-text-muted">
                <li>✓ Add your official company name.</li>
                <li>✓ Upload a clear company logo.</li>
                <li>✓ Provide your official website.</li>
                <li>✓ Describe your work culture.</li>
                <li>✓ Add correct contact information.</li>
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
