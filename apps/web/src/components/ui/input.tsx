import * as React from "react";
import { cn } from "@/lib/cn";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, ...props }, ref) {
    return (
      <input
        ref={ref}
        className={cn(
          "focus-ring h-12 w-full rounded-xl border border-border bg-[color-mix(in_srgb,var(--bg-elevated)_84%,transparent)] px-4 text-[0.95rem] text-text placeholder:text-muted shadow-[inset_0_1px_0_color-mix(in_srgb,var(--ghost)_4%,transparent)]",
          className,
        )}
        {...props}
      />
    );
  },
);

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(function Textarea({ className, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      className={cn(
        "focus-ring min-h-28 w-full rounded-xl border border-border bg-[color-mix(in_srgb,var(--bg-elevated)_84%,transparent)] px-4 py-3 text-[0.95rem] text-text placeholder:text-muted shadow-[inset_0_1px_0_color-mix(in_srgb,var(--ghost)_4%,transparent)]",
        className,
      )}
      {...props}
    />
  );
});

