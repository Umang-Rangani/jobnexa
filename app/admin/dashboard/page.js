import { redirect } from "next/navigation";
import Link from "next/link";
import connectDB from "@/lib/db";
import { getAuthUser } from "@/lib/auth";
import User from "@/models/User";
import Job from "@/models/Job";
import Application from "@/models/Application";
import AdminHeader from "@/components/layout/AdminHeader";

export default async function AdminDashboardPage() {
  const user = await getAuthUser();

  if (!user) {
    redirect("/login");
  }

  if (!["admin", "superadmin"].includes(user.role)) {
    redirect("/");
  }

  await connectDB();

  const [
    totalUsers,
    totalCandidates,
    totalRecruiters,
    totalJobs,
    pendingJobs,
    approvedJobs,
    totalApplications,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: "candidate" }),
    User.countDocuments({ role: "recruiter" }),
    Job.countDocuments(),
    Job.countDocuments({ status: "pending" }),
    Job.countDocuments({ status: "approved" }),
    Application.countDocuments(),
  ]);

  const stats = [
    { title: "Total Users", value: totalUsers },
    { title: "Candidates", value: totalCandidates },
    { title: "Recruiters", value: totalRecruiters },
    { title: "Total Jobs", value: totalJobs },
    { title: "Pending Jobs", value: pendingJobs },
    { title: "Approved Jobs", value: approvedJobs },
    { title: "Applications", value: totalApplications },
  ];

  return (
    <main className="min-h-screen bg-background">
      <AdminHeader userName={user.name} />

      <section className="p-6">
        <h2 className="text-lg font-bold text-text mb-5">Dashboard Overview</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <div
              key={stat.title}
              className="rounded-xl border border-border bg-surface p-5"
            >
              <p className="text-sm text-text-muted">{stat.title}</p>

              <h3 className="mt-2 text-2xl font-bold text-text">
                {stat.value}
              </h3>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-xl border border-border bg-surface p-5">
          <h2 className="text-lg font-bold text-text">Quick Actions</h2>

          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              href="/admin/jobs"
              className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              Manage Job Approvals
            </Link>

            <Link
              href="/admin/users"
              className="rounded-lg border border-border px-5 py-2.5 text-sm font-semibold text-text hover:bg-background"
            >
              Manage Users
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
