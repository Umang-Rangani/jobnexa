const benefits = [
  {
    icon: "🛡️",
    title: "Verified Job Listings",
    description:
      "Explore genuine job opportunities from trusted and verified employers.",
  },
  {
    icon: "⚡",
    title: "Easy Applications",
    description:
      "Apply for your dream job quickly with your profile and saved resume.",
  },
  {
    icon: "🏢",
    title: "Top Companies",
    description:
      "Connect with leading companies and discover exciting career opportunities.",
  },
  {
    icon: "📈",
    title: "Career Growth",
    description:
      "Find opportunities that match your skills and help you grow professionally.",
  },
];

export default function WhyChooseUs() {
  return (
    <section className="bg-background px-3 py-7 sm:px-5 lg:px-8">
      <div className="mx-auto w-full">
        <div className="mb-5 text-center">
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">
            Why JobNexa
          </p>
          <h2 className="mt-1 text-xl font-bold text-text sm:text-2xl">
            Why Choose JobNexa?
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-text-muted">
            Everything you need to discover opportunities and build your career.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((benefit) => (
            <div
              key={benefit.title}
              className="rounded-xl border border-border bg-surface p-4 transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-md"
            >
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary-light text-xl">
                {benefit.icon}
              </div>

              <h3 className="text-sm font-bold text-text">{benefit.title}</h3>

              <p className="mt-2 text-xs leading-5 text-text-muted">
                {benefit.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
