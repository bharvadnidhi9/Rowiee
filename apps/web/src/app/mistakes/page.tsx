"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, RotateCcw, Sparkles, X } from "lucide-react";
import { AppShell } from "@/components/shell/app-shell";
import { AuthGate } from "@/components/auth-gate";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Markdown } from "@/components/ui/markdown";
import { ErrorState, LoadingState, PageHeader } from "@/components/ui/states";
import { api, getErrorMessage, unwrap } from "@/lib/api";
import type { Mistake } from "@/lib/api-types";

function MistakesContent() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<"all" | "new" | "revised">("all");
  const [explanations, setExplanations] = useState<Record<string, string>>({});

  const aiStatus = useQuery({ queryKey: ["ai-status"], queryFn: () => unwrap(api.GET("/api/ai/status")) });
  const mistakes = useQuery<Mistake[]>({
    queryKey: ["mistakes", filter],
    queryFn: async () => {
      const suffix = filter === "all" ? "" : `?status=${filter}`;
      return (await unwrap(api.GET(`/api/mistakes${suffix}` as "/api/mistakes"))) as Mistake[];
    },
  });

  const update = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "new" | "revised" }) =>
      unwrap(api.PATCH("/api/mistakes/{mistake_id}", { params: { path: { mistake_id: id } }, body: { status } })),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["mistakes"] }),
        queryClient.invalidateQueries({ queryKey: ["progress"] }),
      ]);
    },
  });

  const explain = useMutation({
    mutationFn: (id: string) =>
      unwrap(api.POST("/api/mistakes/{mistake_id}/explain", {
        params: { path: { mistake_id: id } },
        body: { mode: "beginner" },
      })),
    onSuccess: (result, id) => setExplanations((current) => ({ ...current, [id]: result.text ?? "" })),
  });

  const counts = {
    all: mistakes.data?.length ?? 0,
    new: (mistakes.data ?? []).filter((item) => item.status === "new").length,
    revised: (mistakes.data ?? []).filter((item) => item.status === "revised").length,
  };

  return (
    <div className="mx-auto max-w-[1400px] space-y-8">
      <PageHeader
        index="05 / Mistakes"
        title={<>Keep what <em>slipped</em>.</>}
        description="One card per wrong answer. Marking a card revised creates a single real activity event and nudges that topic's mastery."
        actions={
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter mistakes">
            {(["all", "new", "revised"] as const).map((value) => (
              <Button key={value} size="sm" variant={filter === value ? "primary" : "secondary"} onClick={() => setFilter(value)}>
                {value[0].toUpperCase() + value.slice(1)} {filter === value ? counts[value] : ""}
              </Button>
            ))}
          </div>
        }
      />
      {mistakes.isLoading ? <LoadingState label="Loading your mistakes…" /> : null}
      {mistakes.isError ? <ErrorState error={mistakes.error} retry={() => void mistakes.refetch()} /> : null}
      {!mistakes.isLoading && !mistakes.data?.length ? (
        <Card className="p-10">
          <p className="meta text-muted">05 / Empty</p>
          <h2 className="display-serif mt-4 text-5xl">Nothing to revisit <em>yet</em>.</h2>
          <p className="mt-5 max-w-xl text-sm leading-7 text-muted">
            Wrong answers from real quizzes appear here automatically. There are no preset mistakes in Rowiee.
          </p>
        </Card>
      ) : null}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {mistakes.data?.map((mistake) => (
          <Card key={mistake.id} className="flex flex-col p-6">
            <div className="flex items-start justify-between gap-3">
              <Badge tone={mistake.status === "revised" ? "success" : "warning"}>{mistake.status}</Badge>
              <span className="meta text-muted">{new Date(mistake.created_at).toLocaleDateString()}</span>
            </div>
            <h3 className="mt-5 font-display text-2xl leading-snug tracking-[-0.02em]">{mistake.prompt}</h3>
            <div className="mt-5 space-y-2 text-sm">
              <p className="text-muted">You chose: <span className="text-error">{mistake.selected_answer || "—"}</span></p>
              <p className="text-muted">Correct: <span className="text-success">{mistake.correct_answer}</span></p>
            </div>
            {mistake.explanation ? <div className="mt-5 border-t border-border pt-4"><Markdown>{mistake.explanation}</Markdown></div> : null}
            {explanations[mistake.id] ? (
              <div className="mt-5 rounded-xl border border-border p-4">
                <p className="meta text-muted">AI explanation</p>
                <div className="mt-3"><Markdown>{explanations[mistake.id]}</Markdown></div>
              </div>
            ) : null}
            {explain.isError && explain.variables === mistake.id ? <p className="mt-3 text-sm text-error">{getErrorMessage(explain.error)}</p> : null}
            <div className="mt-auto flex flex-wrap gap-2 pt-6">
              <Button
                size="sm"
                variant="secondary"
                disabled={aiStatus.data ? !aiStatus.data.configured : explain.isPending}
                onClick={() => explain.mutate(mistake.id)}
              >
                <Sparkles size={14} aria-hidden="true" /> Explain it to me
              </Button>
              {mistake.status === "new" ? (
                <Button size="sm" disabled={update.isPending} onClick={() => update.mutate({ id: mistake.id, status: "revised" })}>
                  <Check size={14} aria-hidden="true" /> Revised
                </Button>
              ) : (
                <Button size="sm" variant="ghost" disabled={update.isPending} onClick={() => update.mutate({ id: mistake.id, status: "new" })}>
                  <RotateCcw size={14} aria-hidden="true" /> Reopen
                </Button>
              )}
            </div>
            {aiStatus.data && !aiStatus.data.configured ? (
              <p className="mt-3 text-xs text-muted">AI explanation needs GEMINI_API_KEY in the backend. The saved explanation above still works.</p>
            ) : null}
          </Card>
        ))}
      </div>
      {update.isError ? <p className="text-sm text-error" role="alert">{getErrorMessage(update.error)}</p> : null}
    </div>
  );
}

export default function MistakesPage() {
  return (
    <AppShell>
      <AuthGate index="05 / Mistakes" title="Revisit your mistakes." description="Sign in to see wrong answers from your own quizzes.">
        <MistakesContent />
      </AuthGate>
    </AppShell>
  );
}
