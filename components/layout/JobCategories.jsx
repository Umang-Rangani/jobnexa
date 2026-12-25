"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import axiosInstance from "@/lib/axios";
import { toast } from "sonner";
import {
  Code,
  Palette,
  Megaphone,
  Wallet,
  Users,
  TrendingUp,
  Headset,
  Database,
  BriefcaseBusiness,
} from "lucide-react";

const categoryStyles = {
  development: {
    icon: Code,
    color: "bg-blue-50 text-blue-600",
  },
  design: {
    icon: Palette,
    color: "bg-purple-50 text-purple-600",
  },
  marketing: {
    icon: Megaphone,
    color: "bg-orange-50 text-orange-600",
  },
  finance: {
    icon: Wallet,
    color: "bg-green-50 text-green-600",
  },
  "human resources": {
    icon: Users,
    color: "bg-pink-50 text-pink-600",
  },
  sales: {
    icon: TrendingUp,
    color: "bg-yellow-50 text-yellow-600",
  },
  "customer support": {
    icon: Headset,
    color: "bg-cyan-50 text-cyan-600",
  },
  "data science": {
    icon: Database,
    color: "bg-indigo-50 text-indigo-600",
  },
};

export default function JobCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axiosInstance.get("/jobs/categories");

        if (response.data.success) {
          setCategories(response.data.categories);
        }
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Failed to load job categories.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  return (
    <section className="bg-background px-3 py-6 sm:px-5 lg:px-8">
      <div className="mx-auto w-full">
        {/* Section Header */}
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">
              Explore Opportunities
            </p>

            <h2 className="mt-1 text-xl font-bold text-text sm:text-2xl">
              Browse by Category
            </h2>
          </div>

          <Link
            href="/jobs"
            className="text-xs font-semibold text-primary transition hover:underline sm:text-sm"
          >
            View All →
          </Link>
        </div>

        {/* Category Grid */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {loading ? (
            Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3 sm:p-4"
              >
                <div className="h-11 w-11 shrink-0 animate-pulse rounded-lg bg-border" />

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="h-3.5 w-3/4 animate-pulse rounded bg-border" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-border" />
                </div>
              </div>
            ))
          ) : categories.length > 0 ? (
            categories.map((category) => {
              const style = categoryStyles[category._id] || {
                icon: BriefcaseBusiness,
                color: "bg-primary-light text-primary",
              };

              const Icon = style.icon;

              return (
                <Link
                  key={category._id}
                  href={`/jobs?category=${encodeURIComponent(category.name)}`}
                  className="group flex items-center gap-3 rounded-xl border border-border bg-surface p-3 transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md sm:p-4"
                >
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${style.color}`}
                  >
                    <Icon size={21} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-text transition group-hover:text-primary">
                      {category.name}
                    </h3>

                    <p className="mt-1 text-xs text-text-muted">
                      {category.jobs} Jobs
                    </p>
                  </div>
                </Link>
              );
            })
          ) : (
            <div className="col-span-full rounded-xl border border-dashed border-border py-8 text-center">
              <BriefcaseBusiness
                size={28}
                className="mx-auto text-text-muted"
              />

              <p className="mt-2 text-sm font-medium text-text">
                No categories available
              </p>

              <p className="mt-1 text-xs text-text-muted">
                Categories will appear when jobs are published.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
