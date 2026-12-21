import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-background px-4">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-primary">404</h1>

        <h2 className="mt-3 text-xl font-bold text-text">Page Not Found</h2>

        <p className="mt-2 text-sm text-text-muted">
          Sorry, the page or job you are looking for does not exist.
        </p>

        <Link
          href="/jobs"
          className="mt-5 inline-flex rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          Explore Jobs
        </Link>
      </div>
    </main>
  );
}
