"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import ThemeSwitcher from "@/components/common/ThemeSwitcher";
import axiosInstance from "@/lib/axios";
import NotificationDropdown from "../common/NotificationDropdown";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Find Jobs", href: "/jobs" },
  { name: "Companies", href: "/companies" },
  { name: "About Us", href: "/about" },
];

export default function Navbar() {
  const router = useRouter();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);

  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [logoutLoading, setLogoutLoading] = useState(false);

  // Get Logged-in User
  useEffect(() => {
    const getCurrentUser = async () => {
      try {
        const response = await axiosInstance.get("/auth/me");

        if (response.data.success) {
          setUser(response.data.user);
        }
      } catch (error) {
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    };

    getCurrentUser();
  }, []);

  // Handle Logout
  const handleLogout = async () => {
    try {
      setLogoutLoading(true);

      const response = await axiosInstance.post("/auth/logout");

      if (response.data.success) {
        setUser(null);
        setIsAccountOpen(false);
        setIsMenuOpen(false);

        router.push("/login");
        router.refresh();
      }
    } catch (error) {
      console.error("Logout Error:", error);

      alert(
        error.response?.data?.message || "Logout failed. Please try again.",
      );
    } finally {
      setLogoutLoading(false);
    }
  };

  // Dashboard URL Based on Role
  const dashboardLink = {
    candidate: "/candidate/dashboard",
    recruiter: "/recruiter/dashboard",
    admin: "/admin/dashboard",
    superadmin: "/superadmin/dashboard",
  };

  const accountDashboard = dashboardLink[user?.role] || "/";

  return (
    <header className="sticky top-0 z-[100] border-b border-border bg-surface shadow-sm">
      <nav className="mx-auto flex h-16 w-full items-center justify-between px-3 sm:px-5 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-lg font-bold text-white">
            J
          </div>

          <span className="text-xl font-extrabold tracking-tight text-text">
            Job<span className="text-primary">Nexa</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-6 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="text-[13px] font-semibold text-text-muted transition hover:text-primary"
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 md:flex">
          <ThemeSwitcher />

          {!authLoading && user && <NotificationDropdown />}

          {!authLoading && !user && (
            <>
              <Link
                href="/login"
                className="px-2 py-2 text-[13px] font-semibold text-text transition hover:text-primary"
              >
                Login
              </Link>

              <Link
                href="/register"
                className="rounded-lg bg-primary px-4 py-2 text-[13px] font-semibold text-white transition hover:bg-primary-hover"
              >
                Register
              </Link>
            </>
          )}

          {!authLoading && user && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsAccountOpen(!isAccountOpen)}
                className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-semibold text-text hover:bg-background"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-light text-xs font-bold text-primary">
                  {user.name?.charAt(0).toUpperCase()}
                </span>

                <span className="max-w ">{user.email}</span>

                <span className="text-xs">⌄</span>
              </button>

              {isAccountOpen && (
                <div className="absolute right-0 top-full z-110 mt-2 w-52 rounded-xl border border-border bg-surface p-2 shadow-lg">
                  <div className="border-b border-border px-3 py-2">
                    <p className="truncate text-sm font-semibold text-text">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-text-muted">
                      {user.email}
                    </p>
                  </div>

                  <Link
                    href={accountDashboard}
                    onClick={() => setIsAccountOpen(false)}
                    className="mt-1 block rounded-lg px-3 py-2 text-xs font-medium text-text hover:bg-background"
                  >
                    My Dashboard
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={logoutLoading}
                    className="mt-1 w-full rounded-lg px-3 py-2 text-left text-xs font-semibold text-red-500 hover:bg-red-50 disabled:opacity-50"
                  >
                    {logoutLoading ? "Logging out..." : "Logout"}
                  </button>
                </div>
              )}
            </div>
          )}
          
          
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeSwitcher />

          {!authLoading && user && <NotificationDropdown />}

          <button
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-text"
            aria-label="Toggle navigation menu"
            aria-expanded={isMenuOpen}
          >
            <span className="text-xl">{isMenuOpen ? "×" : "☰"}</span>
          </button>
        </div>
      </nav>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="border-t border-border bg-surface px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setIsMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-semibold text-text-muted transition hover:bg-primary-light hover:text-primary"
              >
                {link.name}
              </Link>
            ))}

            {!authLoading && !user && (
              <div className="mt-2 grid grid-cols-2 gap-2 border-t border-border pt-3">
                <Link
                  href="/login"
                  onClick={() => setIsMenuOpen(false)}
                  className="rounded-lg border border-border py-2 text-center text-sm font-semibold text-text"
                >
                  Login
                </Link>

                <Link
                  href="/register"
                  onClick={() => setIsMenuOpen(false)}
                  className="rounded-lg bg-primary py-2 text-center text-sm font-semibold text-white"
                >
                  Register
                </Link>
              </div>
            )}

            {!authLoading && user && (
              <div className="mt-2 border-t border-border pt-3">
                <div className="mb-2 px-3">
                  <p className="text-sm font-semibold text-text">{user.name}</p>
                  <p className="text-xs text-text-muted">{user.email}</p>
                </div>

                <Link
                  href={accountDashboard}
                  onClick={() => setIsMenuOpen(false)}
                  className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-text hover:bg-background"
                >
                  My Dashboard
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={logoutLoading}
                  className="mt-1 w-full rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-red-500 hover:bg-red-50 disabled:opacity-50"
                >
                  {logoutLoading ? "Logging out..." : "Logout"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
