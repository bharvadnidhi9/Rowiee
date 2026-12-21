"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Flame, Target } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AppShell } from "@/components/shell/app-shell";
import { AuthGate } from "@/components/auth-gate";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ErrorState, LoadingState, PageHeader } from "@/components/ui/states";
import { api, unwrap } from "@/lib/api";
import type { Activity, Mastery, ProgressSummary } from "@/lib/api-types";

function Stat({ label, value, note }: { label: string; value: string | number; note?: string }) {
  return (
    <Card className="p-6">
      <p className="meta text-muted">{label}</p>
      <p className="display-serif mt-4 text-[clamp(2.5rem,6vw,4.5rem)] leading-none">{value}</p>
      {note ? <p className="mt-4 text-sm leading-6 text-muted">{note}</p> : null}
    </Card>
  );
}

function ProgressContent() {
  const summary = useQuery<ProgressSummary>({
    queryKey: ["progress", "summary"],
    queryFn: () => unwrap(api.GET("/api/progress/summary")) as Promise<ProgressSummary>,
  });
  const mastery = useQuery<Mastery[]>({
    queryKey: ["progress", "mastery"],
    queryFn: async () => (await unwrap(api.GET("/api/progress/mastery"))) as Mastery[],
  });
  const activity = useQuery<Activity[]>({
    queryKey: ["progress", "activity"],
    queryFn: async () => (await unwrap(api.GET("/api/progress/activity", { params: { query: { limit: 30 } } }))) as Activity[],
  });

  if (summary.isLoading || mastery.isLoading || activity.isLoading) return <LoadingState label="Calculating your progress…" />;
  if (summary.isError || mastery.isError || activity.isError) {
    return (
      <ErrorState
        error={summary.error ?? mastery.error ?? activity.error}
        retry={() => { void summary.refetch(); void mastery.refetch(); void activity.refetch(); }}
      />
    );
  }

  const data = summary.data!;
  const chartData = mastery.data!.map((row) => ({
    topic: row.topic_name,
    mastery: Math.round(row.mastery * 100),
  }));
  const eventLabels: Record<string, string> = {
    topic_completed: "Topic completed",
    quiz_submitted: "Quiz submitted",
    session_completed: "Session completed",
    mistake_revised: "Mistake revised",
  };

  return (
    <div className="mx-auto max-w-[1600px] space-y-8">
      <PageHeader
        index="06 / Progress"
        title={<>Show the <em>work</em>.</>}
        description="Every number here comes from recorded activity. Opening the app, refreshing, and empty chats never count."
        actions={<Badge tone={data.streak.current > 0 ? "success" : "neutral"}><Flame size={13} aria-hidden="true" /> {data.streak.current}-day streak</Badge>}
      />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Qualifying days" value={data.qualifying_days} note="Days with at least one qualifying event in your timezone." />
        <Stat label="Longest streak" value={data.streak.longest} note={`Current streak: ${data.streak.current} days.`} />
        <Stat label="Quizzes submitted" value={data.quizzes_submitted} note={`${data.topics_completed} topics completed · ${data.sessions_completed} sessions completed.`} />
        <Stat label="Average mastery" value={`${Math.round(data.average_mastery * 100)}%`} note={`${data.mistakes_revised} revision events recorded.`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Card className="p-6">
          <div className="flex items-baseline justify-between gap-4">
            <div>
              <p className="meta text-muted">Mastery by topic</p>
              <h2 className="mt-3 font-display text-3xl tracking-[-0.02em]">Where you stand</h2>
            </div>
            <Target className="text-muted" size={20} aria-hidden="true" />
          </div>
          {chartData.length ? (
            <div className="mt-8 h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 80 }}>
                  <CartesianGrid stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="topic" angle={-35} textAnchor="end" interval={0} height={90} tick={{ fill: "var(--text-muted)", fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: "var(--text-muted)", fontSize: 11 }} />
                  <Tooltip cursor={{ fill: "var(--bg-elevated)" }} contentStyle={{ background: "var(--bg-elevated)", border: "1px solid var(--border)", borderRadius: 12, color: "var(--text)" }} />
                  <Bar dataKey="mastery" fill="var(--ghost)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="mt-8 rounded-xl border border-dashed border-border p-10 text-center">
              <p className="text-sm leading-7 text-muted">No mastery data yet. Take a quiz to create your first real mastery record.</p>
              <Link href="/practice" className="mt-5 inline-flex"><Button size="sm" variant="secondary">Go to practice</Button></Link>
            </div>
          )}
        </Card>

        <div className="space-y-6">
          <Card className="p-6">
            <p className="meta text-muted">Weak topics</p>
            {data.weak_topics.length ? (
              <ul className="mt-5 space-y-3">
                {data.weak_topics.slice(0, 6).map((item) => (
                  <li key={String(item.topic_id)} className="flex items-center justify-between gap-3 rounded-xl border border-border p-4">
                    <span className="truncate text-sm">{String(item.topic_name)}</span>
                    <Badge>{Math.round(Number(item.mastery) * 100)}%</Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-5 text-sm leading-7 text-muted">No weak topics recorded yet. Mastery below 60% appears here after quizzes.</p>
            )}
          </Card>
          <Card className="p-6">
            <p className="meta text-muted">Revision suggestions</p>
            <ul className="mt-5 space-y-3">
              {data.revision_suggestions.length ? data.revision_suggestions.slice(0, 6).map((item, i) => (
                <li key={`${String(item.type)}-${String(item.id)}-${i}`} className="flex items-center justify-between gap-3 text-sm">
                  <span className="min-w-0 truncate text-muted">{String(item.label)}</span>
                  {item.type === "mistake" ? (
                    <Link href="/mistakes" className="focus-ring inline-flex items-center gap-1 rounded text-xs text-text hover:underline">Review <ArrowUpRight size={12} /></Link>
                  ) : (
                    <Link href="/teacher" className="focus-ring inline-flex items-center gap-1 rounded text-xs text-text hover:underline">Study <ArrowUpRight size={12} /></Link>
                  )}
                </li>
              )) : <li className="text-sm leading-7 text-muted">Nothing queued. Finish a quiz or revise a mistake to generate suggestions.</li>}
            </ul>
          </Card>
        </div>
      </div>

      <Card className="p-6">
        <p className="meta text-muted">Activity ledger</p>
        {activity.data!.length ? (
          <ol className="mt-5 space-y-3">
            {activity.data!.map((event) => (
              <li key={event.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border px-4 py-3">
                <div>
                  <p className="text-sm font-medium">{eventLabels[event.event_type] ?? event.event_type}</p>
                  {event.topic_name ? <p className="text-xs text-muted">{event.topic_name}</p> : null}
                </div>
                <span className="meta text-muted">{new Date(event.created_at).toLocaleString()}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-5 text-sm leading-7 text-muted">No activity recorded yet. Your first qualifying lesson, quiz, session, or revision appears here.</p>
        )}
      </Card>
    </div>
  );
}

export default function ProgressPage() {
  return (
    <AppShell>
      <AuthGate index="06 / Progress" title="Measure what matters." description="Sign in to see honest progress computed from your own activity.">
        <ProgressContent />
      </AuthGate>
    </AppShell>
  );
}
