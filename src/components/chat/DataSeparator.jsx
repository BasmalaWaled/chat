export default function DateSeparator({ label }) {
  return (
    <div className="my-4 flex items-center justify-center">
      <span className="rounded-full bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-soft">
        {label}
      </span>
    </div>
  );
}
