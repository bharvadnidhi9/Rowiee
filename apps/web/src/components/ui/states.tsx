"use client";

import { AlertTriangle, LoaderCircle, RotateCcw } from "lucide-react";
import { Button } from "./button";
import { Card } from "./card";
import { getErrorMessage } from "@/lib/api";

export function PageHeader({
  index,
  title,
  description,
  actions,
}: {
  index: string;
  title: React.ReactNode;
  description: string;
  actions?: React.ReactNode;
}) {
  return (
    <header className="flex flex-col gap-6 border-b border-border pb-8 md:flex-row md:items-end md:justify-between">
      <div className="max-w-3xl">
        <p className="meta text-muted">{index}</p>
        <h1 className="display-serif mt-4 text-[clamp(2.6rem,6vw,5.5rem)] leading-[0.95]">{title}</h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-muted">{description}</p>
      </div>
      {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
    </header>
  );
}

export function LoadingState({ label = "Loading your data…" }: { label?: string }) {
  return (
    <Card className="flex items-center gap-4 p-8 text-muted">
      <LoaderCircle className="animate-spin" size={18} aria-hidden="true" />
      <span className="text-sm">{label}</span>
    </Card>
  );
}

export function ErrorState({ error, retry }: { error: unknown; retry?: () => void }) {
  return (
    <Card className="border-[color-mix(in_srgb,var(--error)_40%,transparent)] p-8">
      <div className="flex items-start gap-4">
        <AlertTriangle className="mt-0.5 shrink-0 text-error" size={20} aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className="meta text-error">Connection problem</p>
          <p className="mt-2 text-sm leading-7 text-text">{getErrorMessage(error)}</p>
          <p className="mt-2 text-sm leading-6 text-muted">
            Rowiee will not show placeholder data. Check the connection and try again.
          </p>
          {retry ? (
            <Button className="mt-5" variant="secondary" size="sm" onClick={retry}>
              <RotateCcw size={14} aria-hidden="true" />
              Retry
            </Button>
          ) : null}
        </div>
      </div>
    </Card>
  );
}
