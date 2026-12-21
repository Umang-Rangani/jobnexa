import Link from "next/link";

export default function CTASection() {
  return (
    <section className="bg-background px-3 py-7 sm:px-5 lg:px-8">
      <div className="mx-auto grid w-full gap-4 md:grid-cols-2">
        {/* Candidate CTA */}
        <div className="rounded-xl bg-primary p-5 text-white sm:p-6">
          <span className="text-2xl">🚀</span>

          <h2 className="mt-3 text-xl font-bold">Find Your Dream Job</h2>

          <p className="mt-2 max-w-md text-sm leading-6 text-white/80">
            Explore thousands of opportunities and take the next step in your
            career.
          </p>

          <Link
            href="/jobs"
            className="mt-4 inline-flex rounded-lg bg-white px-4 py-2 text-sm font-semibold text-primary transition hover:bg-gray-100"
          >
            Explore Jobs →
          </Link>
        </div>

        {/* Recruiter CTA */}
        <div className="rounded-xl border border-border bg-surface p-5 sm:p-6">
          <span className="text-2xl">🏢</span>

          <h2 className="mt-3 text-xl font-bold text-text">
            Hire the Right Talent
          </h2>

          <p className="mt-2 max-w-md text-sm leading-6 text-text-muted">
            Connect with skilled professionals and find the perfect candidates
            for your team.
          </p>

          <Link
            href="/recruiter/register"
            className="mt-4 inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-hover"
          >
            Post a Job →
          </Link>
        </div>
      </div>
    </section>
  );
}
