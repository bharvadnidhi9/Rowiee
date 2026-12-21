"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const HeroSceneImpl = dynamic(() => import("./hero-scene"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-charcoal" aria-hidden="true" />,
});

function useShouldRender3D() {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.matchMedia("(max-width: 768px)").matches;
    const lowPower = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    setOk(!reduce && !small && !(typeof lowPower === "number" && lowPower <= 4) && !saveData);
  }, []);
  return ok;
}

export function HeroSceneLazy({ className = "" }: { className?: string }) {
  const ok = useShouldRender3D();
  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      {ok ? (
        <HeroSceneImpl />
      ) : (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_65%_45%,var(--overlay)_0%,var(--raised)_40%,var(--charcoal)_100%)]" aria-hidden="true">
          <div className="absolute left-[60%] top-[35%] h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full border border-border bg-[radial-gradient(circle_at_30%_30%,color-mix(in_srgb,var(--ghost)_18%,transparent),color-mix(in_srgb,var(--ghost)_2%,transparent)_60%,transparent)]" />
          <div className="absolute left-[72%] top-[58%] h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-[2rem] border border-border bg-[linear-gradient(135deg,color-mix(in_srgb,var(--linen)_14%,transparent),color-mix(in_srgb,var(--linen)_2%,transparent))]" />
          <div className="absolute left-[52%] top-[62%] h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_30%_30%,color-mix(in_srgb,var(--ghost)_22%,transparent),color-mix(in_srgb,var(--ghost)_4%,transparent))]" />
        </div>
      )}
    </div>
  );
}

