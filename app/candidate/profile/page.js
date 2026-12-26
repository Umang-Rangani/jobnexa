"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Pencil,
  UserRound,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  BriefcaseBusiness,
  Award,
  FileText,
  GraduationCap,
  ShieldCheck,
} from "lucide-react";

import axiosInstance from "@/lib/axios";
import { toast } from "sonner";

import Breadcrumb from "@/components/common/Breadcrumb";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import CandidateHeader from "@/components/layout/CandidateHeader";

export default function CandidateProfilePage() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await axiosInstance.get("/candidate/profile");

        setUser(response.data.user || null);
        setProfile(response.data.profile || null);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to load profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const detailItems = [
    { label: "Email Address", value: user?.email, icon: Mail },
    { label: "Phone Number", value: profile?.phone, icon: Phone },
    { label: "Location", value: profile?.location, icon: MapPin },
    {
      label: "Date of Birth",
      value: profile?.dateOfBirth
        ? new Date(profile.dateOfBirth).toLocaleDateString("en-IN")
        : "",
      icon: CalendarDays,
    },
    { label: "Gender", value: profile?.gender, icon: UserRound },
    {
      label: "Experience",
      value: profile?.experience,
      icon: BriefcaseBusiness,
    },
  ];

  // if (loading) {
  //   return <LoadingSpinner message="Loading candidate profile..." />;
  // }

  return (
    <>
      <CandidateHeader userName={user?.name || "Candidate"} />

      {loading ? (
        <LoadingSpinner message="Loading candidate profile..." />
      ) : (
        <main className="min-h-screen bg-background">
          <section className="w-full px-3 py-5 sm:px-6 lg:px-8">
            {/* Page Heading */}
            <div className="flex items-center justify-between gap-3">
              <h1 className="mb-2 text-lg font-bold text-text">My Profile</h1>

              <Link
                href="/candidate/profile/edit"
                className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover"
              >
                <Pencil size={14} />
                Edit Profile
              </Link>
            </div>

            {/* Breadcrumb */}
            <Breadcrumb
              items={[
                { label: "Home", href: "/" },
                { label: "Candidate", href: "/candidate/dashboard" },
                { label: "Profile" },
              ]}
            />

            {!user ? (
              <div className="rounded-xl border border-border bg-surface p-8 text-center">
                <UserRound size={36} className="mx-auto text-text-muted" />

                <h2 className="mt-3 text-sm font-bold text-text">
                  Profile Not Found
                </h2>

                <p className="mt-2 text-xs text-text-muted">
                  Unable to load your account information.
                </p>
              </div>
            ) : (
              <div className="rounded-xl border border-border bg-surface">
                <div className="p-5">
                  {/* Candidate Information Header */}
                  <div className="flex items-center gap-4">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-background">
                      {user.profileImage ? (
                        <Image
                          src={user.profileImage}
                          alt={`${user.name} Profile`}
                          width={64}
                          height={64}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <UserRound size={28} className="text-text-muted" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <h3 className="wrap-break-word text-base font-bold text-text">
                        {user.name}
                      </h3>

                      <p className="mt-1 text-xs text-text-muted">
                        {profile?.professionalTitle ||
                          "Professional title not added"}
                      </p>

                      <p className="mt-1 flex items-center gap-1 text-xs text-text-muted">
                        <MapPin size={13} className="shrink-0" />
                        {profile?.location || "Location not added"}
                      </p>
                    </div>
                  </div>

                  <div className="my-5 border-t border-border" />

                  {/* Personal Information */}
                  <h3 className="mb-4 text-sm font-bold text-text">
                    Personal Information
                  </h3>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {detailItems.map((item) => {
                      const Icon = item.icon;

                      return (
                        <div
                          key={item.label}
                          className="flex items-start gap-3"
                        >
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
                            <Icon size={17} />
                          </div>

                          <div className="min-w-0">
                            <p className="text-[11px] text-text-muted">
                              {item.label}
                            </p>

                            <p className="mt-1 break-words text-xs font-semibold text-text">
                              {item.value || "Not provided"}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Professional Information */}
                  <div className="mt-6 border-t border-border pt-5">
                    <h3 className="mb-4 text-sm font-bold text-text">
                      Professional Information
                    </h3>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
                          <BriefcaseBusiness size={17} />
                        </div>

                        <div>
                          <p className="text-[11px] text-text-muted">
                            Professional Title
                          </p>
                          <p className="mt-1 text-xs font-semibold text-text">
                            {profile?.professionalTitle || "Not provided"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
                          <Award size={17} />
                        </div>

                        <div>
                          <p className="text-[11px] text-text-muted">Skills</p>
                          <p className="mt-1 break-words text-xs font-semibold text-text">
                            {profile?.skills?.length
                              ? profile.skills.join(", ")
                              : "Not provided"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
                          <FileText size={17} />
                        </div>

                        <div>
                          <p className="text-[11px] text-text-muted">Resume</p>

                          {profile?.resume ? (
                            <a
                              href="/api/candidate/profile/resume"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-1 block text-xs font-semibold text-primary hover:underline"
                            >
                              View Resume
                            </a>
                          ) : (
                            <p className="mt-1 text-xs font-semibold text-text">
                              Not uploaded
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* About / Summary */}
                  <div className="mt-6 border-t border-border pt-5">
                    <h3 className="text-sm font-bold text-text">About Me</h3>

                    <p className="mt-3 whitespace-pre-wrap text-xs leading-6 text-text-muted">
                      {profile?.summary || "No professional summary added."}
                    </p>
                  </div>

                  {/* Account Information */}
                  <div className="mt-6 border-t border-border pt-5">
                    <h3 className="mb-4 text-sm font-bold text-text">
                      Account Information
                    </h3>

                    <div className="flex flex-wrap items-center gap-3">
                      <div className="flex items-center gap-2 rounded-lg bg-background px-3 py-2">
                        <ShieldCheck
                          size={16}
                          className={
                            user.isEmailVerified
                              ? "text-green-600"
                              : "text-amber-500"
                          }
                        />
                        <span className="text-xs font-semibold text-text">
                          Email{" "}
                          {user.isEmailVerified ? "Verified" : "Not Verified"}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 rounded-lg bg-background px-3 py-2">
                        <CalendarDays size={16} className="text-text-muted" />
                        <span className="text-xs font-semibold text-text">
                          Joined{" "}
                          {new Date(user.createdAt).toLocaleDateString("en-IN")}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>
        </main>
      )}
    </>
  );
}
