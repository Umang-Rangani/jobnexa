"use client";

import { useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Users,
  UserRound,
  Mail,
  ShieldCheck,
  CalendarDays,
  Filter,
  X,
} from "lucide-react";

import AdminHeader from "@/components/layout/AdminHeader";
import axiosInstance from "@/lib/axios";
import LoadingSpinner from "@/components/common/LoadingSpinner";

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  // Fetch All Users
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axiosInstance.get("/admin/users");

      if (response.data.success) {
        setUsers(response.data.users);
      }
    } catch (error) {
      console.error("Fetch Users Error:", error);

      setError(error.response?.data?.message || "Failed to fetch users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Search and Role Filter
  const filteredUsers = users.filter((user) => {
    const searchMatch =
      user.name?.toLowerCase().includes(search.toLowerCase()) ||
      user.email?.toLowerCase().includes(search.toLowerCase());

    const roleMatch = roleFilter === "all" || user.role === roleFilter;

    return searchMatch && roleMatch;
  });

  // Reset Filters
  const clearFilters = () => {
    setSearch("");
    setRoleFilter("all");
  };

  return (
    <>
      <AdminHeader />

      <main className="min-h-screen bg-background p-4 sm:p-6 lg:p-8">
        {/* Page Heading */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-text">Users Management</h2>

            <p className="mt-1 text-xs text-text-muted">
              View and manage all registered candidates and recruiters.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchUsers}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-xs font-semibold text-text transition hover:bg-background disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {/* Total Users */}
        <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-border bg-surface p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-text-muted">
                  Total Users
                </p>

                <h3 className="mt-2 text-2xl font-bold text-text">
                  {users.length}
                </h3>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-light text-primary">
                <Users size={20} />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-surface p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-text-muted">
                  Candidates
                </p>

                <h3 className="mt-2 text-2xl font-bold text-text">
                  {users.filter((user) => user.role === "candidate").length}
                </h3>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <UserRound size={20} />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-surface p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-text-muted">
                  Recruiters
                </p>

                <h3 className="mt-2 text-2xl font-bold text-text">
                  {users.filter((user) => user.role === "recruiter").length}
                </h3>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-50 text-purple-600">
                <ShieldCheck size={20} />
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="mb-5 flex flex-col gap-3 rounded-xl border border-border bg-surface p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
            />

            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-border bg-background py-2.5 pl-9 pr-9 text-xs text-text outline-none transition placeholder:text-text-muted focus:border-primary"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text"
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="relative sm:w-48">
            <Filter
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
            />

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="w-full appearance-none rounded-lg border border-border bg-background py-2.5 pl-9 pr-3 text-xs text-text outline-none focus:border-primary"
            >
              <option value="all">All Roles</option>
              <option value="candidate">Candidates</option>
              <option value="recruiter">Recruiters</option>
            </select>
          </div>

          {(search || roleFilter !== "all") && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-primary transition hover:bg-primary-light"
            >
              <X size={14} />
              Clear Filters
            </button>
          )}
        </div>

        {/* Users Table */}
        <div className="overflow-hidden rounded-xl border border-border bg-surface">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-4">
            <h3 className="text-sm font-bold text-text">All Users</h3>

            <p className="text-xs text-text-muted">
              Showing {filteredUsers.length} of {users.length} users
            </p>
          </div>

          {loading ? (
            <div className="p-10">
              <LoadingSpinner message="Loading users..." />
            </div>
          ) : error ? (
            <div className="p-8 text-center">
              <p className="text-sm font-medium text-red-500">{error}</p>

              <button
                type="button"
                onClick={fetchUsers}
                className="mt-3 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover"
              >
                Try Again
              </button>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="p-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary-light text-primary">
                <Users size={22} />
              </div>

              <p className="mt-3 text-sm font-semibold text-text">
                No Users Found
              </p>

              <p className="mt-1 text-xs text-text-muted">
                {users.length === 0
                  ? "No candidates or recruiters have registered yet."
                  : "No users match your search or selected role."}
              </p>

              {users.length > 0 && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-3 text-xs font-semibold text-primary hover:underline"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px] text-left">
                <thead className="bg-background">
                  <tr className="text-[11px] font-semibold uppercase tracking-wide text-text-muted">
                    <th className="px-5 py-3">User</th>
                    <th className="px-5 py-3">Email</th>
                    <th className="px-5 py-3">Role</th>
                    <th className="px-5 py-3">Email Verification</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Joined Date</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-border">
                  {filteredUsers.map((user) => (
                    <tr
                      key={user._id}
                      className="text-xs text-text transition hover:bg-background/70"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {user.profileImage ? (
                            <img
                              src={user.profileImage}
                              alt={user.name}
                              className="h-9 w-9 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-light text-sm font-bold text-primary">
                              {user.name?.charAt(0).toUpperCase()}
                            </div>
                          )}

                          <span className="font-semibold text-text">
                            {user.name}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1.5">
                          <Mail size={13} className="text-text-muted" />
                          {user.email}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-full bg-primary-light px-3 py-1 text-[10px] font-semibold capitalize text-primary">
                          {user.role}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        {user.isEmailVerified ? (
                          <span className="font-semibold text-green-600">
                            Verified
                          </span>
                        ) : (
                          <span className="font-semibold text-amber-600">
                            Not Verified
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        {user.isActive ? (
                          <span className="font-semibold text-green-600">
                            Active
                          </span>
                        ) : (
                          <span className="font-semibold text-red-500">
                            Inactive
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4 text-text-muted">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays size={13} />
                          {new Date(user.createdAt).toLocaleDateString(
                            "en-IN",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            },
                          )}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
