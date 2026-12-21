"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Plus, Trash2 } from "lucide-react";
import { AppShell } from "@/components/shell/app-shell";
import { AuthGate } from "@/components/auth-gate";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ErrorState, LoadingState, PageHeader } from "@/components/ui/states";
import { api, getErrorMessage, unwrap } from "@/lib/api";
import { useTopicTree } from "@/hooks/use-library";
import type { Session } from "@/lib/api-types";

function localInputValue(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function utcNaiveToDate(value: string) {
  return new Date(value.endsWith("Z") ? value : `${value}Z`);
}

function startOfWeek(date: Date) {
  const copy = new Date(date);
  const day = copy.getDay();
  copy.setDate(copy.getDate() - (day === 0 ? 6 : day - 1));
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function PlannerContent() {
  const queryClient = useQueryClient();
  const [weekOffset, setWeekOffset] = useState(0);
  const [title, setTitle] = useState("");
  const [topicId, setTopicId] = useState("");
  const [start, setStart] = useState(() => localInputValue(new Date()));
  const [minutes, setMinutes] = useState("45");

  const sessions = useQuery<Session[]>({
    queryKey: ["sessions"],
    queryFn: async () => (await unwrap(api.GET("/api/sessions"))) as Session[],
  });
  const tree = useTopicTree();

  useEffect(() => {
    if (!topicId && tree.topics.length) setTopicId(tree.topics[0].id);
  }, [tree.topics, topicId]);

  const create = useMutation({
    mutationFn: () => {
      const startDate = new Date(start);
      const endDate = new Date(startDate.getTime() + Number(minutes) * 60_000);
      return unwrap(
        api.POST("/api/sessions", {
          body: {
            title,
            topic_id: topicId || null,
            planned_start: localInputValue(startDate),
            planned_end: localInputValue(endDate),
          },
        }),
      );
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["sessions"] });
      setTitle("");
    },
  });
  const complete = useMutation({
    mutationFn: (id: string) => unwrap(api.POST("/api/sessions/{session_id}/complete", { params: { path: { session_id: id } } })),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["sessions"] });
      await queryClient.invalidateQueries({ queryKey: ["progress"] });
    },
  });
  const remove = useMutation({
    mutationFn: (id: string) => unwrap(api.DELETE("/api/sessions/{session_id}", { params: { path: { session_id: id } } })),
    onSuccess: async () => queryClient.invalidateQueries({ queryKey: ["sessions"] }),
  });

  const weekStart = useMemo(() => {
    const date = startOfWeek(new Date());
    date.setDate(date.getDate() + weekOffset * 7);
    return date;
  }, [weekOffset]);
  const days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => {
      const day = new Date(weekStart);
      day.setDate(day.getDate() + i);
      return day;
    }),
    [weekStart],
  );
  const todayKey = localInputValue(new Date()).slice(0, 10);
  const sessionsByDay = (day: Date) =>
    (sessions.data ?? []).filter((session) => localInputValue(utcNaiveToDate(session.planned_start)).slice(0, 10) === localInputValue(day).slice(0, 10));

  return (
    <div className="mx-auto max-w-[1600px] space-y-8">
      <PageHeader
        index="03 / Planner"
        title={<>Plan the <em>work</em>.</>}
        description="Sessions are real calendar entries in your timezone. Completing one counts toward your streak — opening the app never does."
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={() => setWeekOffset((v) => v - 1)}>← Previous</Button>
            <Button variant="secondary" size="sm" onClick={() => setWeekOffset(0)}>This week</Button>
            <Button variant="secondary" size="sm" onClick={() => setWeekOffset((v) => v + 1)}>Next →</Button>
          </>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[330px_minmax(0,1fr)]">
        <Card className="p-6">
          <p className="meta text-muted">New session</p>
          <form
            className="mt-5 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (title.trim() && start) create.mutate();
            }}
          >
            <Field label="What will you study?"><Input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} placeholder="e.g. Work through mitosis" required /></Field>
            <Field label="Topic (optional)">
              <select value={topicId} onChange={(e) => setTopicId(e.target.value)} className="focus-ring h-12 w-full rounded-xl border border-border bg-bg-elevated px-3 text-sm" aria-label="Session topic">
                <option value="">No topic</option>
                {tree.topics.map((topic) => <option key={topic.id} value={topic.id}>{topic.name}</option>)}
              </select>
            </Field>
            <Field label="Start"><Input type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} required /></Field>
            <Field label="Minutes"><Input type="number" min={15} max={480} step={15} value={minutes} onChange={(e) => setMinutes(e.target.value)} /></Field>
            <Button type="submit" disabled={create.isPending || !title.trim()}><Plus size={15} aria-hidden="true" /> Schedule</Button>
          </form>
          {create.isError ? <p className="mt-4 text-sm text-error" role="alert">{getErrorMessage(create.error)}</p> : null}
          {!tree.topics.length ? <p className="mt-4 text-sm leading-6 text-muted">No topics yet. You can still schedule a session, or <a href="/library" className="underline">add topics in your Library</a>.</p> : null}
        </Card>

        <div>
          {sessions.isLoading ? <LoadingState label="Loading your week…" /> : null}
          {sessions.isError ? <ErrorState error={sessions.error} retry={() => void sessions.refetch()} /> : null}
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-7">
            {days.map((day) => {
              const key = localInputValue(day).slice(0, 10);
              const isToday = key === todayKey;
              const items = sessionsByDay(day);
              return (
                <div key={key} className={`min-h-52 rounded-2xl border p-3 ${isToday ? "border-border bg-[color-mix(in_srgb,var(--sage)_14%,transparent)]" : "border-border bg-[color-mix(in_srgb,var(--ghost)_3%,transparent)]"}`}>
                  <div className="flex items-baseline justify-between">
                    <p className="meta text-muted">{day.toLocaleDateString(undefined, { weekday: "short" })}</p>
                    <span className="text-sm font-medium">{day.getDate()}</span>
                  </div>
                  <div className="mt-4 space-y-2">
                    {items.map((session) => (
                      <div key={session.id} className="rounded-xl border border-border p-3">
                        <p className="text-xs font-medium leading-5">{session.title}</p>
                        <p className="meta mt-1 text-muted">{utcNaiveToDate(session.planned_start).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}</p>
                        <div className="mt-2 flex items-center justify-between gap-1">
                          <Badge tone={session.status === "completed" ? "success" : "neutral"}>{session.status}</Badge>
                          {session.status === "planned" ? (
                            <button type="button" className="focus-ring rounded p-1 text-muted hover:text-text" onClick={() => complete.mutate(session.id)} aria-label={`Complete ${session.title}`}><Check size={14} /></button>
                          ) : null}
                          <button type="button" className="focus-ring rounded p-1 text-muted hover:text-error" onClick={() => remove.mutate(session.id)} aria-label={`Delete ${session.title}`}><Trash2 size={13} /></button>
                        </div>
                      </div>
                    ))}
                    {!items.length ? <p className="text-xs text-muted">Nothing planned.</p> : null}
                  </div>
                </div>
              );
            })}
          </div>
          {complete.isError || remove.isError ? <p className="mt-4 text-sm text-error">{getErrorMessage(complete.error ?? remove.error)}</p> : null}
        </div>
      </div>
    </div>
  );
}

export default function PlannerPage() {
  return (
    <AppShell>
      <AuthGate index="03 / Planner" title="Plan your study." description="Sign in to schedule real sessions tied to your own topics.">
        <PlannerContent />
      </AuthGate>
    </AppShell>
  );
}
