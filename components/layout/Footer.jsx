import Link from "next/link";

const footerLinks = {
  quickLinks: [
    { name: "Home", href: "/" },
    { name: "Find Jobs", href: "/jobs" },
    { name: "Companies", href: "/companies" },
    { name: "About Us", href: "/about" },
  ],
  candidates: [
    { name: "Browse Jobs", href: "/jobs" },
    { name: "My Applications", href: "/applications" },
    { name: "Saved Jobs", href: "/saved-jobs" },
    { name: "My Profile", href: "/profile" },
  ],
  recruiters: [
    { name: "Post a Job", href: "/recruiter/jobs/create" },
    { name: "Find Candidates", href: "/recruiter/candidates" },
    { name: "Recruiter Login", href: "/login" },
    { name: "Register", href: "/register" },
  ],
};

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-surface ">
      <div className="mx-auto grid w-full gap-7 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8 ">
        {/* Brand */}
        <div>
          <Link href="/" className="inline-flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-lg font-bold text-white">
              J
            </span>
            <span className="text-lg font-extrabold text-text">
              Job<span className="text-primary">Nexa</span>
            </span>
          </Link>

          <p className="mt-3 max-w-xs text-xs leading-5 text-text-muted">
            Connecting talented people with great opportunities. Build your
            career and discover your future with JobNexa.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="mb-3 text-sm font-bold text-text">Quick Links</h3>
          <ul className="space-y-2">
            {footerLinks.quickLinks.map((link) => (
              <li key={link.name}>
                <Link
                  href={link.href}
                  className="text-xs text-text-muted transition hover:text-primary"
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Candidates */}
        <div>
          <h3 className="mb-3 text-sm font-bold text-text">For Candidates</h3>
          <ul className="space-y-2">
            {footerLinks.candidates.map((link) => (
              <li key={link.name}>
                <Link
                  href={link.href}
                  className="text-xs text-text-muted transition hover:text-primary"
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Recruiters */}
        <div>
          <h3 className="mb-3 text-sm font-bold text-text">For Recruiters</h3>
          <ul className="space-y-2">
            {footerLinks.recruiters.map((link) => (
              <li key={link.name}>
                <Link
                  href={link.href}
                  className="text-xs text-text-muted transition hover:text-primary"
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-border px-4 py-4 text-center sm:px-6">
        <p className="text-xs text-text-muted">
          © 2026 JobNexa. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
