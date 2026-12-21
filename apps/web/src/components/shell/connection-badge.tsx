"use client";

import { Wifi, WifiOff, LoaderCircle } from "lucide-react";
import { useConnection } from "@/hooks/use-connection";
import { cn } from "@/lib/cn";

export function ConnectionBadge({ className }: { className?: string }) {
  const { state } = useConnection();
  const map = {
    checking: { label: "Checking", icon: LoaderCircle, tone: "text-muted border-border", spin: true },
    connected: { label: "Connected", icon: Wifi, tone: "text-success border-[color-mix(in_srgb,var(--success)_35%,transparent)]", spin: false },
    degraded: { label: "Degraded", icon: Wifi, tone: "text-warning border-[color-mix(in_srgb,var(--warning)_35%,transparent)]", spin: false },
    offline: { label: "Offline", icon: WifiOff, tone: "text-error border-[color-mix(in_srgb,var(--error)_35%,transparent)]", spin: false },
  } as const;
  const item = map[state];
  const Icon = item.icon;
  return (
    <div
      className={cn("meta inline-flex items-center gap-2 rounded-full border px-3 py-2", item.tone, className)}
      aria-live="polite"
      title={state === "offline" ? "API unreachable. The app will retry automatically." : "Backend connection status"}
    >
      <Icon size={14} className={item.spin ? "animate-spin" : ""} aria-hidden="true" />
      <span>{item.label}</span>
    </div>
  );
}
