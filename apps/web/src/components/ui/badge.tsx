import { cn } from "@/lib/cn";

type Tone = "neutral" | "success" | "warning" | "error";

const tones: Record<Tone, string> = {
  neutral: "border-border text-muted bg-transparent",
  success: "border-[color-mix(in_srgb,var(--success)_40%,transparent)] text-success bg-success/10",
  warning: "border-[color-mix(in_srgb,var(--warning)_40%,transparent)] text-warning bg-warning/10",
  error: "border-[color-mix(in_srgb,var(--error)_40%,transparent)] text-error bg-error/10",
};

export function Badge({ children, tone = "neutral", className }: { children: React.ReactNode; tone?: Tone; className?: string }) {
  return (
    <span className={cn("meta inline-flex items-center gap-2 rounded-full border px-3 py-1.5", tones[tone], className)}>
      {children}
    </span>
  );
}
