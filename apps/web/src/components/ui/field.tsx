import { cn } from "@/lib/cn";

export function Field({
  label,
  hint,
  error,
  children,
  className,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block space-y-2", className)}>
      <span className="meta text-muted">{label}</span>
      {children}
      {hint && !error ? <span className="block text-sm text-muted">{hint}</span> : null}
      {error ? <span className="block text-sm text-error">{error}</span> : null}
    </label>
  );
}
