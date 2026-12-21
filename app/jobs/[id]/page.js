import Breadcrumb from "@/components/common/Breadcrumb";
import FeatureList from "@/components/common/FeatureList";
import JobInfoCard from "@/components/common/JobInfoCard";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import SaveJobButton from "@/components/common/SaveJobButton";
import SkillTags from "@/components/common/SkillTags";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

const jobs = [
  {
    id: 1,
    company: "Google",
    logo: "G",
    role: "Frontend Developer",
    location: "Ahmedabad, India",
    type: "Full Time",
    workMode: "On-site",
    experience: "1-3 Years",
    salary: "₹8 - 12 LPA",
    posted: "2 days ago",
    applicants: "120+",
    description:
      "We are looking for a talented Frontend Developer to build modern, responsive and user-friendly web applications. You will collaborate with designers and backend developers to create excellent digital experiences.",
    skills: ["HTML", "CSS", "JavaScript", "React", "Next.js"],
    responsibilities: [
      "Build responsive web applications using React.",
      "Develop reusable and maintainable UI components.",
      "Work closely with designers and backend developers.",
      "Optimize application performance and user experience.",
    ],
    benefits: [
      "Health Insurance",
      "Flexible Hours",
      "Learning Budget",
      "Paid Leaves",
    ],
  },
  {
    id: 2,
    company: "Microsoft",
    logo: "M",
    role: "UI/UX Designer",
    location: "Bangalore, India",
    type: "Full Time",
    workMode: "Hybrid",
    experience: "2-4 Years",
    salary: "₹6 - 10 LPA",
    posted: "3 days ago",
    applicants: "85+",
    description:
      "Design intuitive and engaging digital experiences for our products.",
    skills: ["Figma", "UI Design", "UX Research", "Wireframing"],
    responsibilities: [
      "Create user-friendly interfaces.",
      "Conduct user research and testing.",
      "Build prototypes and design systems.",
    ],
    benefits: ["Health Insurance", "Hybrid Work", "Paid Leaves"],
  },
  {
    id: 3,
    company: "Amazon",
    logo: "A",
    role: "Full Stack Developer",
    location: "Remote",
    type: "Full Time",
    workMode: "Remote",
    experience: "2-5 Years",
    salary: "₹10 - 15 LPA",
    posted: "1 day ago",
    applicants: "200+",
    description:
      "Build scalable frontend and backend applications for modern business solutions.",
    skills: ["React", "Node.js", "MongoDB", "Express.js"],
    responsibilities: [
      "Develop frontend and backend features.",
      "Design and maintain APIs.",
      "Improve application scalability.",
    ],
    benefits: ["Remote Work", "Health Insurance", "Flexible Hours"],
  },
  {
    id: 4,
    company: "Adobe",
    logo: "A",
    role: "Product Designer",
    location: "Pune, India",
    type: "Part Time",
    workMode: "On-site",
    experience: "1-3 Years",
    salary: "₹7 - 11 LPA",
    posted: "4 days ago",
    applicants: "65+",
    description:
      "Create meaningful product experiences through research and design.",
    skills: ["Figma", "Prototyping", "UI/UX", "Design Systems"],
    responsibilities: [
      "Design product interfaces.",
      "Create interactive prototypes.",
      "Collaborate with product teams.",
    ],
    benefits: ["Learning Budget", "Paid Leaves"],
  },
  {
    id: 5,
    company: "Infosys",
    logo: "I",
    role: "Backend Developer",
    location: "Ahmedabad, India",
    type: "Full Time",
    workMode: "On-site",
    experience: "Fresher",
    salary: "₹5 - 8 LPA",
    posted: "5 days ago",
    applicants: "90+",
    description: "Develop reliable and efficient backend services.",
    skills: ["Node.js", "Java", "SQL", "MongoDB"],
    responsibilities: [
      "Develop backend services.",
      "Maintain database operations.",
      "Write clean and efficient code.",
    ],
    benefits: ["Training", "Health Insurance", "Paid Leaves"],
  },
  {
    id: 6,
    company: "TCS",
    logo: "T",
    role: "Data Analyst",
    location: "Mumbai, India",
    type: "Full Time",
    workMode: "Hybrid",
    experience: "0-2 Years",
    salary: "₹4 - 7 LPA",
    posted: "2 days ago",
    applicants: "150+",
    description: "Analyze business data and generate useful business insights.",
    skills: ["Excel", "SQL", "Python", "Power BI"],
    responsibilities: [
      "Analyze business datasets.",
      "Create reports and dashboards.",
      "Present insights to stakeholders.",
    ],
    benefits: ["Hybrid Work", "Training", "Health Insurance"],
  },
];

export default function JobDetailsPage({ params }) {
  return (
    <Suspense fallback={<LoadingSpinner message="Loading job details..." />}>
      <JobDetailsContent params={params} />
    </Suspense>
  );
}

async function JobDetailsContent({ params }) {
  const { id } = await params;

  const job = jobs.find((item) => item.id === Number(id));

  if (!job) notFound();

  return (
    <main className="min-h-screen bg-background px-3 py-5 sm:px-5 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Breadcrumb */}
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Jobs", href: "/jobs" },
            { label: job.role },
          ]}
        />

        {/* Company Header */}
        <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-border bg-primary-light text-3xl font-bold text-primary">
              {job.logo}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold text-text sm:text-2xl">
                  {job.role}
                </h1>
                <span className="rounded-md bg-green-50 px-2 py-1 text-[11px] font-semibold text-green-700">
                  Active
                </span>
              </div>

              <p className="mt-1 text-sm font-medium text-text-muted">
                {job.company}
              </p>

              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs text-text-muted">
                <span>📍 {job.location}</span>
                <span>🕒 {job.posted}</span>
                <span>👥 {job.applicants} applicants</span>
              </div>
            </div>

            <Link
              href="/jobs"
              className="rounded-lg border border-border px-3 py-2 text-xs font-semibold text-text transition hover:bg-background"
            >
              ← All Jobs
            </Link>
          </div>
        </section>

        {/* Main Content */}
        <div className="mt-4 grid items-start gap-4 lg:grid-cols-[1fr_320px]">
          {/* Left Content */}
          <div className="space-y-4">
            {/* Job Overview */}
            <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
              <h2 className="text-base font-bold text-text">Job Overview</h2>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <JobInfoCard icon="💰" label="Salary" value={job.salary} />

                <JobInfoCard icon="💼" label="Job Type" value={job.type} />

                <JobInfoCard icon="📍" label="Work Mode" value={job.workMode} />

                <JobInfoCard
                  icon="🎯"
                  label="Experience"
                  value={job.experience}
                />
              </div>
            </section>

            {/* About Job */}
            <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
              <h2 className="text-base font-bold text-text">
                About This Position
              </h2>

              <p className="mt-3 text-sm leading-7 text-text-muted">
                {job.description}
              </p>

              <section className="mt-5">
                <FeatureList
                  title="Key Responsibilities"
                  items={job.responsibilities}
                  icon="✓"
                />
              </section>
            </section>

            {/* Skills */}
            <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
              <h2 className="text-base font-bold text-text">
                Skills & Requirements
              </h2>

              <div className="mt-3">
                <SkillTags skills={job.skills} />
              </div>
            </section>

            {/* Benefits */}
            <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
              <FeatureList
                title="Perks & Benefits"
                items={job.benefits}
                icon="✦"
              />
            </section>
          </div>

          {/* Right Apply Card */}
          <aside className="lg:sticky lg:top-20">
            <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
              <p className="text-xs font-medium text-text-muted">
                Expected Annual Salary
              </p>

              <h2 className="mt-1 text-2xl font-bold text-text">
                {job.salary}
              </h2>

              <p className="mt-1 text-xs text-text-muted">
                Salary as mentioned by employer
              </p>

              <div className="my-4 border-t border-border" />

              <div className="space-y-3 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-text-muted">Company</span>
                  <span className="font-semibold text-text">{job.company}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-text-muted">Experience</span>
                  <span className="font-semibold text-text">
                    {job.experience}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-text-muted">Work Mode</span>
                  <span className="font-semibold text-text">
                    {job.workMode}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-text-muted">Applicants</span>
                  <span className="font-semibold text-text">
                    {job.applicants}
                  </span>
                </div>
              </div>

              <button
                type="button"
                className="mt-5 w-full rounded-lg bg-primary px-4 py-3 text-sm font-bold text-white transition hover:bg-primary-hover"
              >
                Apply for this Job →
              </button>

              <div className="mt-2">
                <SaveJobButton />
              </div>

              <p className="mt-3 text-center text-[11px] text-text-muted">
                Free to apply · Secure application
              </p>
            </div>

            <div className="mt-3 rounded-xl border border-border bg-surface p-4">
              <h3 className="text-sm font-bold text-text">Need Help?</h3>
              <p className="mt-1 text-xs leading-5 text-text-muted">
                Explore more opportunities and find the right career path.
              </p>
              <Link
                href="/jobs"
                className="mt-3 inline-block text-xs font-bold text-primary hover:text-primary-hover"
              >
                Explore More Jobs →
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
