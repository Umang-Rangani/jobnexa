export default function JobInfoCard({ icon, label, value }) {
  return (
    <div className="rounded-lg border border-border bg-background p-3 transition hover:border-primary/40">
      <span className="text-lg">{icon}</span>

      <p className="mt-2 text-[11px] text-text-muted">{label}</p>

      <p className="mt-1 text-xs font-bold text-text">{value}</p>
    </div>
  );
}
