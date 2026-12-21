export default function SkillTags({ skills = [] }) {
  if (!skills.length) {
    return <p className="text-xs text-text-muted">No skills added yet.</p>;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {skills.map((skill) => (
        <span
          key={skill}
          className="rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-text transition hover:border-primary/40"
        >
          {skill}
        </span>
      ))}
    </div>
  );
}
