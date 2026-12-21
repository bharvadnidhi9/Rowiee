"use client";

import Link from "next/link";
import { AppShell } from "@/components/shell/app-shell";
import { useTheme } from "@/components/theme-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { TiltCard } from "@/components/ui/tilt-card";
import { PageHeader } from "@/components/ui/states";

const tokens = [
  ["charcoal", "var(--charcoal)"],
  ["sage", "var(--sage)"],
  ["linen", "var(--linen)"],
  ["mist", "var(--mist)"],
  ["ghost", "var(--ghost)"],
  ["success", "var(--success)"],
  ["warning", "var(--warning)"],
  ["error", "var(--error)"],
] as const;

export default function DesignSystemPage() {
  const { theme, setTheme } = useTheme();

  return (
    <AppShell>
      <div className="mx-auto max-w-[1400px] space-y-8">
        <PageHeader
          index="DEV / Design system"
          title={<>The <em>material</em>.</>}
          description="A live inventory of the approved tokens, type scale, surfaces, and motion primitives used across Rowiee."
        />
        <Card className="p-6">
          <p className="meta text-muted">Palette</p>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {tokens.map(([name, value]) => (
              <div key={name} className="rounded-xl border border-border p-3">
                <span className="block h-12 rounded-lg border border-border" style={{ background: value }} aria-hidden="true" />
                <p className="meta mt-3 text-muted">{name}</p>
              </div>
            ))}
          </div>
        </Card>
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-6">
            <p className="meta text-muted">Typography</p>
            <h2 className="display-serif mt-6 text-[clamp(2.5rem,6vw,5rem)]">Learn what <em>you</em> choose.</h2>
            <p className="mt-5 text-base leading-7 text-muted">Geist carries the body. Instrument Serif carries the moments that matter.</p>
            <p className="meta mt-6 text-muted">01 / Section index</p>
          </Card>
          <TiltCard className="p-6">
            <p className="meta text-muted">Material</p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Badge tone="neutral">Neutral</Badge>
              <Badge tone="success">Success</Badge>
              <Badge tone="warning">Warning</Badge>
              <Badge tone="error">Error</Badge>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button size="sm" variant={theme === "dark" ? "primary" : "secondary"} onClick={() => setTheme("dark")}>Dark theme</Button>
              <Button size="sm" variant={theme === "light" ? "primary" : "secondary"} onClick={() => setTheme("light")}>Light theme</Button>
            </div>
            <div className="mt-6"><Input placeholder="Input surface" aria-label="Design system input" /></div>
          </TiltCard>
        </div>
        <Card className="p-6">
          <p className="meta text-muted">Route check</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/library"><Button variant="secondary" size="sm">Library</Button></Link>
            <Link href="/teacher"><Button variant="secondary" size="sm">Teacher</Button></Link>
            <Link href="/progress"><Button variant="secondary" size="sm">Progress</Button></Link>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
