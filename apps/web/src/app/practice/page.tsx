"use client";

import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Check, Clock3, Play, Sparkles, X } from "lucide-react";
import { AppShell } from "@/components/shell/app-shell";
import { AuthGate } from "@/components/auth-gate";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Markdown } from "@/components/ui/markdown";
import { ErrorState, LoadingState, PageHeader } from "@/components/ui/states";
import { api, getErrorMessage, unwrap } from "@/lib/api";
import { useTopicTree } from "@/hooks/use-library";
import type { Assessment, AssessmentDetail, Attempt, Review } from "@/lib/api-types";

function utcNaiveToDate(value: string) {
  return new Date(value.endsWith("Z") ? value : `${value}Z`);
}

function PracticeContent() {
  const queryClient = useQueryClient();
  const [topicId, setTopicId] = useState("");
  const [count, setCount] = useState("5");
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [review, setReview] = useState<Review | null>(null);
  const [remaining, setRemaining] = useState(0);
  const expiredOnce = useRef(false);

  const aiStatus = useQuery({ queryKey: ["ai-status"], queryFn: () => unwrap(api.GET("/api/ai/status")) });
  const tree = useTopicTree();
  const assessments = useQuery<Assessment[]>({
    queryKey: ["assessments"],
    queryFn: async () => (await unwrap(api.GET("/api/assessments"))) as Assessment[],
  });
  const detail = useQuery<AssessmentDetail>({
    queryKey: ["assessment", attempt?.assessment_id],
    queryFn: () =>
      unwrap(api.GET("/api/assessments/{assessment_id}", { params: { path: { assessment_id: attempt!.assessment_id } } })) as Promise<AssessmentDetail>,
    enabled: Boolean(attempt),
  });

  useEffect(() => {
    if (!topicId && tree.topics.length) setTopicId(tree.topics[0].id);
  }, [tree.topics, topicId]);

  const generate = useMutation({
    mutationFn: async () => {
      const quiz = await unwrap(api.POST("/api/ai/quiz", { body: { space_id: null, topic_id: topicId || null, count: Number(count), difficulty: "mixed" } }));
      const questions = (quiz as { questions: { prompt: string; choices: string[]; correct_answer: string; explanation?: string }[] }).questions.map((question) => ({ ...question, explanation: question.explanation ?? "" }));
      const assessment = await unwrap(api.POST("/api/assessments", {
        body: {
          title: "Generated quiz",
          topic_id: topicId || null,
          time_limit_seconds: Math.max(60, Number(count) * 90),
          questions,
        },
      }));
      return unwrap(api.POST("/api/assessments/{assessment_id}/start", { params: { path: { assessment_id: (assessment as { id: string }).id } } })) as Promise<Attempt>;
    },
    onSuccess: async (started) => {
      setAttempt(started);
      setAnswers({});
      setReview(null);
      await queryClient.invalidateQueries({ queryKey: ["assessments"] });
    },
  });

  const startExisting = useMutation({
    mutationFn: (id: string) => unwrap(api.POST("/api/assessments/{assessment_id}/start", { params: { path: { assessment_id: id } } })) as Promise<Attempt>,
    onSuccess: (started) => {
      setAttempt(started);
      setAnswers({});
      setReview(null);
    },
  });

  const answer = useMutation({
    mutationFn: (input: { questionId: string; selected: string }) =>
      unwrap(api.POST("/api/attempts/{attempt_id}/answer", {
        params: { path: { attempt_id: attempt!.id } },
        body: { question_id: input.questionId, selected_answer: input.selected },
      })),
  });

  const submit = useMutation({
    mutationFn: (reason: "manual" | "expiry" = "manual") =>
      unwrap(api.POST("/api/attempts/{attempt_id}/submit", { params: { path: { attempt_id: attempt!.id } }, body: { reason } })),
    onSuccess: async () => {
      const result = await unwrap(api.GET("/api/attempts/{attempt_id}/review", { params: { path: { attempt_id: attempt!.id } } })) as Review;
      setReview(result);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["mistakes"] }),
        queryClient.invalidateQueries({ queryKey: ["progress"] }),
        queryClient.invalidateQueries({ queryKey: ["assessments"] }),
      ]);
    },
  });

  const expire = useMutation({
    mutationFn: () => unwrap(api.POST("/api/attempts/{attempt_id}/expire", { params: { path: { attempt_id: attempt!.id } } })),
    onSuccess: async () => {
      const result = await unwrap(api.GET("/api/attempts/{attempt_id}/review", { params: { path: { attempt_id: attempt!.id } } })) as Review;
      setReview(result);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["mistakes"] }),
        queryClient.invalidateQueries({ queryKey: ["progress"] }),
      ]);
    },
  });

  const expireNow = expire.mutate;
  useEffect(() => {
    if (!attempt?.expires_at || review) return;
    const tick = () => {
      const seconds = Math.max(0, Math.floor((utcNaiveToDate(attempt.expires_at!).getTime() - Date.now()) / 1000));
      setRemaining(seconds);
      if (seconds === 0 && !expiredOnce.current) {
        expiredOnce.current = true;
        expireNow();
      }
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [attempt, review, expireNow]);

  function reset() {
    setAttempt(null);
    setReview(null);
    setAnswers({});
    setRemaining(0);
    expiredOnce.current = false;
  }

  if (review) {
    return (
      <div className="mx-auto max-w-4xl space-y-8">
        <PageHeader index="04 / Practice" title={<>Review your <em>attempt</em>.</>} description="Every wrong answer becomes one mistake. Unanswered questions count in the score but create no mistake." actions={<Button variant="secondary" onClick={reset}><ArrowLeft size={15} /> New attempt</Button>} />
        <Card className="p-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="meta text-muted">Score</p>
              <p className="display-serif mt-3 text-[clamp(3rem,7vw,6rem)]">{Math.round(review.score)}<span className="text-3xl">%</span></p>
            </div>
            <Badge tone={review.score >= 70 ? "success" : "warning"}>{review.correct_count} / {review.total_questions} correct</Badge>
          </div>
          <div className="mt-8 space-y-5 border-t border-border pt-6">
            {review.answers.map((item, i) => (
              <div key={item.question_id} className="rounded-xl border border-border p-5">
                <div className="flex items-start justify-between gap-4">
                  <p className="text-base font-medium">{i + 1}. {item.prompt}</p>
                  {item.is_correct ? <Check className="shrink-0 text-success" size={18} aria-label="Correct" /> : <X className="shrink-0 text-error" size={18} aria-label="Incorrect" />}
                </div>
                <p className="mt-3 text-sm text-muted">Your answer: <span className="text-text">{item.selected_answer || "—"}</span></p>
                {!item.is_correct ? <p className="mt-1 text-sm text-muted">Correct: <span className="text-text">{item.correct_answer}</span></p> : null}
                {item.explanation ? <div className="mt-4"><Markdown>{item.explanation}</Markdown></div> : null}
              </div>
            ))}
          </div>
        </Card>
      </div>
    );
  }

  if (attempt && detail.data) {
    const questions = detail.data.questions ?? [];
    const answered = Object.keys(answers).length;
    const progress = questions.length ? Math.round((answered / questions.length) * 100) : 0;
    const minutes = Math.floor(remaining / 60);
    const seconds = remaining % 60;
    return (
      <div className="mx-auto max-w-4xl space-y-8">
        <PageHeader
          index="04 / Practice"
          title={<>Focused <em>practice</em>.</>}
          description="Answer every question you can. Submission is final and creates mistakes from wrong answers only."
          actions={<Button variant="secondary" onClick={reset}><X size={15} /> Leave attempt</Button>}
        />
        <div className="flex flex-wrap items-center gap-6 rounded-2xl border border-border bg-bg-elevated p-5">
          <div className="flex items-center gap-3"><Clock3 size={18} className="text-muted" aria-hidden="true" /><span className="meta text-muted">{String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")} left</span></div>
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--sage)_22%,transparent)]"><div className="h-full bg-ghost transition-[width]" style={{ width: `${progress}%` }} /></div>
          <span className="meta text-muted">{answered} / {questions.length}</span>
        </div>
        <div className="space-y-6">
          {questions.map((question, i) => (
            <Card key={question.id} className="p-6 md:p-8">
              <p className="meta text-muted">Question {String(i + 1).padStart(2, "0")}</p>
              <h2 className="mt-4 font-display text-2xl leading-snug tracking-[-0.02em] md:text-3xl">{question.prompt}</h2>
              <div className="mt-6 grid gap-3">
                {question.choices.map((choice) => (
                  <button
                    key={choice}
                    type="button"
                    onClick={() => {
                      setAnswers((current) => ({ ...current, [question.id]: choice }));
                      answer.mutate({ questionId: question.id, selected: choice });
                    }}
                    className={`focus-ring rounded-xl border px-4 py-3 text-left text-sm transition ${answers[question.id] === choice ? "border-border bg-[color-mix(in_srgb,var(--sage)_18%,transparent)] text-text" : "border-border text-muted hover:text-text"}`}
                  >
                    {choice}
                  </button>
                ))}
              </div>
            </Card>
          ))}
        </div>
        {answer.isError ? <p className="text-sm text-error">{getErrorMessage(answer.error)}</p> : null}
        <div className="flex flex-wrap items-center gap-3">
          <Button size="lg" disabled={submit.isPending || expire.isPending} onClick={() => submit.mutate("manual")}>Submit attempt</Button>
          <span className="text-sm text-muted">Score counts unanswered questions. No answers are accepted after submit.</span>
        </div>
        {submit.isError || expire.isError ? <p className="text-sm text-error">{getErrorMessage(submit.error ?? expire.error)}</p> : null}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] space-y-8">
      <PageHeader index="04 / Practice" title={<>Test what <em>stuck</em>.</>} description="Generate a quiz from your own sources, or start one you saved earlier. Wrong answers flow straight into Mistakes." />
      <div className="grid gap-6 lg:grid-cols-[380px_minmax(0,1fr)]">
        <Card className="p-6">
          <p className="meta text-muted">Generate from your material</p>
          {aiStatus.isLoading ? <LoadingState label="Checking AI…" /> : null}
          {aiStatus.data && !aiStatus.data.configured ? (
            <div className="mt-5 rounded-xl border border-[color-mix(in_srgb,var(--warning)_40%,transparent)] p-4 text-sm leading-7 text-muted">
              AI quiz generation needs <code className="font-mono text-text">GEMINI_API_KEY</code> in the backend. Existing quizzes can still be started.
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              <div>
                <p className="meta mb-2 text-muted">Topic</p>
                <select value={topicId} onChange={(e) => setTopicId(e.target.value)} className="focus-ring h-12 w-full rounded-xl border border-border bg-bg-elevated px-3 text-sm" aria-label="Quiz topic">
                  <option value="">All sources</option>
                  {tree.topics.map((topic) => <option key={topic.id} value={topic.id}>{topic.name}</option>)}
                </select>
              </div>
              <div>
                <p className="meta mb-2 text-muted">Questions</p>
                <select value={count} onChange={(e) => setCount(e.target.value)} className="focus-ring h-12 w-full rounded-xl border border-border bg-bg-elevated px-3 text-sm" aria-label="Question count">
                  {[3, 5, 8, 10].map((n) => <option key={n} value={n}>{n} questions</option>)}
                </select>
              </div>
              <Button className="w-full" disabled={generate.isPending} onClick={() => generate.mutate()}><Sparkles size={15} /> {generate.isPending ? "Generating…" : "Generate quiz"}</Button>
            </div>
          )}
          {generate.isError ? <p className="mt-4 text-sm text-error">{getErrorMessage(generate.error)}</p> : null}
          {!tree.topics.length ? <p className="mt-4 text-sm leading-6 text-muted">No topics yet. Add some in your Library or upload a syllabus.</p> : null}
        </Card>
        <Card className="p-6">
          <p className="meta text-muted">Saved quizzes</p>
          {assessments.isLoading ? <LoadingState label="Loading quizzes…" /> : null}
          {assessments.isError ? <ErrorState error={assessments.error} retry={() => void assessments.refetch()} /> : null}
          <div className="mt-5 space-y-3">
            {assessments.data?.map((assessment) => (
              <div key={assessment.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-4">
                <div>
                  <p className="text-sm font-medium">{assessment.title}</p>
                  <p className="meta mt-1 text-muted">{assessment.question_count} questions · {assessment.kind}</p>
                </div>
                <Button size="sm" variant="secondary" disabled={startExisting.isPending} onClick={() => startExisting.mutate(assessment.id)}><Play size={14} /> Start</Button>
              </div>
            ))}
            {assessments.data?.length ? null : !assessments.isLoading ? <p className="text-sm leading-7 text-muted">No quizzes saved yet. Generate one from your material to begin.</p> : null}
          </div>
          {startExisting.isError ? <p className="mt-4 text-sm text-error">{getErrorMessage(startExisting.error)}</p> : null}
        </Card>
      </div>
      {attempt && detail.isLoading ? <LoadingState label="Opening attempt…" /> : null}
      {attempt && detail.isError ? <ErrorState error={detail.error} retry={() => void detail.refetch()} /> : null}
    </div>
  );
}

export default function PracticePage() {
  return (
    <AppShell>
      <AuthGate index="04 / Practice" title="Practice honestly." description="Sign in to generate quizzes from your own sources and keep real results.">
        <PracticeContent />
      </AuthGate>
    </AppShell>
  );
}
