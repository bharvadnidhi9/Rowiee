import { Card } from "./card";

export function EmptyState({
  index,
  title,
  description,
  action,
}: {
  index: string;
  title: React.ReactNode;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <Card className="relative overflow-hidden p-8 md:p-10">
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[radial-gradient(circle_at_center,color-mix(in_srgb,var(--ghost)_14%,transparent),transparent_65%)]" />
      <p className="meta text-muted">{index}</p>
      <h2 className="display-serif mt-4 max-w-3xl text-[clamp(2.2rem,5vw,4.5rem)]">{title}</h2>
      <p className="mt-5 max-w-xl text-base leading-7 text-muted">{description}</p>
      {action ? <div className="mt-8 flex flex-wrap gap-3">{action}</div> : null}
    </Card>
  );
}

