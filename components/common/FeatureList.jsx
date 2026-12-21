export default function FeatureList({ title, items = [], icon = "✓" }) {
  return (
    <section>
      {title && <h3 className="text-sm font-bold text-text">{title}</h3>}

      {items.length > 0 ? (
        <ul className="mt-3 space-y-2">
          {items.map((item, index) => (
            <li
              key={`${item}-${index}`}
              className="flex items-start gap-2 text-sm text-text-muted"
            >
              <span className="shrink-0 font-bold text-primary">{icon}</span>

              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-xs text-text-muted">
          No information available.
        </p>
      )}
    </section>
  );
}
