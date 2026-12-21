import Link from "next/link";

export default function Breadcrumb({ items = [] }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="mb-4 flex flex-wrap items-center gap-2 text-xs"
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1;

        return (
          <div
            key={`${item.label}-${index}`}
            className="flex items-center gap-2"
          >
            {index > 0 && <span className="text-text-muted">/</span>}

            {item.href && !isLast ? (
              <Link
                href={item.href}
                className="font-medium text-text-muted transition-colors hover:text-primary"
              >
                {item.label}
              </Link>
            ) : (
              <span className="font-semibold text-primary" aria-current="page">
                {item.label}
              </span>
            )}
          </div>
        );
      })}
    </nav>
  );
}
