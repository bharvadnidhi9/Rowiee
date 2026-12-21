"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/cn";

export function TiltCard({
  className,
  children,
  max = 8,
}: {
  className?: string;
  children: React.ReactNode;
  max?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<React.CSSProperties>({});

  function onMove(e: React.MouseEvent<HTMLDivElement>) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * max * 2;
    const ry = (px - 0.5) * max * 2;
    setStyle({
      transform: `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translate3d(0,-2px,0)`,
      ["--mx" as string]: `${(px * 100).toFixed(2)}%`,
      ["--my" as string]: `${(py * 100).toFixed(2)}%`,
    });
  }

  function onLeave() {
    setStyle({
      transform: "perspective(1100px) rotateX(0deg) rotateY(0deg) translate3d(0,0,0)",
      ["--mx" as string]: "50%",
      ["--my" as string]: "50%",
    });
  }

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={style}
      className={cn(
        "surface group relative overflow-hidden rounded-[1.25rem] transition-transform duration-200 ease-out will-change-transform",
        "before:pointer-events-none before:absolute before:inset-0 before:bg-[radial-gradient(500px_circle_at_var(--mx,50%)_var(--my,50%),color-mix(in_srgb,var(--ghost)_16%,transparent),transparent_45%)] before:opacity-0 before:transition-opacity before:duration-200 hover:before:opacity-100",
        "after:pointer-events-none after:absolute after:inset-x-0 after:top-0 after:h-px after:bg-[linear-gradient(90deg,transparent,color-mix(in_srgb,var(--ghost)_45%,transparent),transparent)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

