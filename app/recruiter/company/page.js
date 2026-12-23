"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Pencil,
  Building2,
  Globe,
  MapPin,
  Users,
  CalendarDays,
  Mail,
  Phone,
} from "lucide-react";

import axiosInstance from "@/lib/axios";
import { toast } from "sonner";

import Breadcrumb from "@/components/common/Breadcrumb";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import RecruiterHeader from "@/components/layout/RecruiterHeader";

export default function RecruiterCompanyPage() {
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load Company Details
  useEffect(() => {
    const fetchCompany = async () => {
      try {
        const response = await axiosInstance.get("/recruiter/company");
        setCompany(response.data.company || null);
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Failed to load company profile.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCompany();
  }, []);

  const detailItems = [
    { label: "Industry", value: company?.industry, icon: Building2 },
    { label: "Company Size", value: company?.companySize, icon: Users },
    { label: "Location", value: company?.location, icon: MapPin },
    { label: "Founded Year", value: company?.foundedYear, icon: CalendarDays },
    { label: "Website", value: company?.website, icon: Globe, link: true },
    { label: "Contact Email", value: company?.email, icon: Mail },
    { label: "Contact Phone", value: company?.phone, icon: Phone },
  ];

  return (
    <>
      <RecruiterHeader />

      {loading ? (
        <LoadingSpinner message="Loading company details..." />
      ) : (
        <main className="min-h-screen bg-background">
          <section className="w-full px-3 py-5 sm:px-6 lg:px-8">
            {/* Edit Button */}
            <div className=" flex items-center justify-between gap-3">
              <h1 className="mb-4 text-lg font-bold text-text">
                Company Information
              </h1>

              <Link
                href="/recruiter/company/edit"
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
                { label: "Recruiter", href: "/recruiter/dashboard" },
                { label: "Company" },
              ]}
            />

            {!company ? (
              <div className="rounded-xl border border-border bg-surface p-8 text-center">
                <Building2 size={36} className="mx-auto text-text-muted" />

                <h2 className="mt-3 text-sm font-bold text-text">
                  Company Profile Not Found
                </h2>

                <p className="mt-2 text-xs text-text-muted">
                  Please add your company information to continue.
                </p>

                <Link
                  href="/recruiter/company/edit"
                  className="mt-4 inline-flex rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-white hover:bg-primary-hover"
                >
                  Add Company Details
                </Link>
              </div>
            ) : (
              <div className="rounded-xl border border-border bg-surface">
                {/* Company Details Header */}
                {/* <div className="border-b border-border px-5 py-4">
                  <h2 className="text-sm font-bold text-text">
                    Company Details
                  </h2>

                  <p className="mt-1 text-xs text-text-muted">
                    Your registered company information.
                  </p>
                </div> */}

                <div className="p-5">
                  {/* Compact Company Logo and Name */}
                  <div className="flex items-center gap-4">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-background">
                      {company.logo ? (
                        <Image
                          src={company.logo}
                          alt={`${company.companyName} Logo`}
                          width={64}
                          height={64}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Building2 size={28} className="text-text-muted" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <h3 className="break-words text-base font-bold text-text">
                        {company.companyName}
                      </h3>

                      <p className="mt-1 text-xs text-text-muted">
                        {company.industry || "Industry not added"}
                      </p>

                      <p className="mt-1 flex items-center gap-1 text-xs text-text-muted">
                        <MapPin size={13} className="shrink-0" />
                        {company.location || "Location not added"}
                      </p>
                    </div>
                  </div>

                  <div className="my-5 border-t border-border" />

                  {/* Company Information */}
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

                            {item.link && item.value ? (
                              <a
                                href={
                                  item.value.startsWith("http")
                                    ? item.value
                                    : `https://${item.value}`
                                }
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-1 block break-all text-xs font-semibold text-primary hover:underline"
                              >
                                {item.value}
                              </a>
                            ) : (
                              <p className="mt-1 break-words text-xs font-semibold text-text">
                                {item.value || "Not provided"}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Company Description */}
                  <div className="mt-6 border-t border-border pt-5">
                    <h3 className="text-sm font-bold text-text">
                      Company Description
                    </h3>

                    <p className="mt-3 whitespace-pre-wrap text-xs leading-6 text-text-muted">
                      {company.description || "No company description added."}
                    </p>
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
