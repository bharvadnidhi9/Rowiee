"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Copy, MessageSquarePlus, RotateCcw, Search, Square, Trash2 } from "lucide-react";
import { AppShell } from "@/components/shell/app-shell";
import { AuthGate } from "@/components/auth-gate";
import { HeroSceneLazy } from "@/components/scene/hero-scene-lazy";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Markdown } from "@/components/ui/markdown";
import { Textarea } from "@/components/ui/input";
import { ErrorState, LoadingState } from "@/components/ui/states";
import { api, getErrorMessage, streamChat, unwrap } from "@/lib/api";
import { libraryKeys, useTopicTree } from "@/hooks/use-library";
import type { Conversation, ConversationDetail, SourceRef } from "@/lib/api-types";

type LocalMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  sourceRefs: SourceRef[];
  status?: "streaming" | "failed" | "stopped";
  error?: string;
};

const modes = [
  { id: "beginner", label: "Beginner", hint: "Plain language, small steps" },
  { id: "professor", label: "Professor", hint: "Structured and precise" },
  { id: "socratic", label: "Socratic", hint: "Questions that make you think" },
  { id: "exam", label: "Exam", hint: "Tight, answer-first" },
] as const;

type Mode = (typeof modes)[number]["id"];

function TeacherContent() {
  const router = useRouter();
  const params = useSearchParams();
  const queryClient = useQueryClient();
  const activeConversation = params.get("conversation");
  const topicId = params.get("topic");

  const [messages, setMessages] = useState<LocalMessage[]>([]);
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<Mode>("beginner");
  const [streaming, setStreaming] = useState(false);
  const [selectedRef, setSelectedRef] = useState<SourceRef | null>(null);
  const [search, setSearch] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [copied, setCopied] = useState("");
  const abortRef = useRef<AbortController | null>(null);

  const aiStatus = useQuery({
    queryKey: ["ai-status"],
    queryFn: () => unwrap(api.GET("/api/ai/status")),
  });
  const conversations = useQuery<Conversation[]>({
    queryKey: ["conversations"],
    queryFn: async () => (await unwrap(api.GET("/api/conversations"))) as Conversation[],
  });
  const detail = useQuery<ConversationDetail>({
    queryKey: ["conversation", activeConversation],
    queryFn: () =>
      unwrap(api.GET("/api/conversations/{conversation_id}", { params: { path: { conversation_id: activeConversation! } } })) as Promise<ConversationDetail>,
    enabled: Boolean(activeConversation),
  });
  const tree = useTopicTree();
  const sources = useQuery({
    queryKey: libraryKeys.sources,
    queryFn: () => unwrap(api.GET("/api/sources")),
  });
  const retrieval = useQuery({
    queryKey: ["retrieve", searchTerm, topicId],
    queryFn: () =>
      unwrap(api.POST("/api/sources/retrieve", { body: { query: searchTerm, topic_id: topicId || null, top_k: 5 } })),
    enabled: Boolean(searchTerm.trim()),
  });

  useEffect(() => {
    if (!activeConversation) {
      setMessages([]);
      return;
    }
    if (detail.data?.id === activeConversation && !streaming) {
      setMessages(
        (detail.data.messages ?? []).map((message) => ({
          id: message.id,
          role: message.role as "user" | "assistant",
          content: message.content,
          sourceRefs: (message.source_refs ?? []) as SourceRef[],
        })),
      );
    }
  }, [activeConversation, detail.data, streaming]);

  const newConversation = useMutation({
    mutationFn: () => unwrap(api.POST("/api/conversations", { body: { title: "New conversation", mode, topic_id: topicId || null } })),
    onSuccess: async (conversation) => {
      await queryClient.invalidateQueries({ queryKey: ["conversations"] });
      setMessages([]);
      router.push(`/teacher?conversation=${(conversation as { id: string }).id}`);
    },
  });

  const deleteConversation = useMutation({
    mutationFn: (id: string) => unwrap(api.DELETE("/api/conversations/{conversation_id}", { params: { path: { conversation_id: id } } })),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["conversations"] });
      setMessages([]);
      router.push("/teacher");
    },
  });

  async function send(text: string) {
    const content = text.trim();
    if (!content || streaming || aiStatus.data && !aiStatus.data.configured) return;
    const messageId = `local-${Date.now()}`;
    const assistantId = `stream-${Date.now()}`;
    setMessages((current) => [
      ...current,
      { id: messageId, role: "user", content, sourceRefs: [] },
      { id: assistantId, role: "assistant", content: "", sourceRefs: [], status: "streaming" },
    ]);
    setInput("");
    setStreaming(true);
    const controller = new AbortController();
    abortRef.current = controller;
    let streamError = false;
    let conversationId = activeConversation;
    try {
      await streamChat(
        {
          message: content,
          mode,
          conversation_id: activeConversation ?? null,
          space_id: null,
          topic_id: topicId || null,
        },
        (event) => {
          if (event.event === "meta") {
            conversationId = String(event.data.conversation_id ?? conversationId ?? "");
            const refs = (event.data.sources ?? []) as SourceRef[];
            setSelectedRef(refs[0] ?? null);
            setMessages((current) => current.map((m) => (m.id === assistantId ? { ...m, sourceRefs: refs } : m)));
            if (!activeConversation && conversationId) router.replace(`/teacher?conversation=${conversationId}`);
          }
          if (event.event === "chunk") {
            const delta = typeof event.data.text === "string" ? event.data.text : "";
            setMessages((current) => current.map((m) => (m.id === assistantId ? { ...m, content: m.content + delta } : m)));
          }
          if (event.event === "error") {
            streamError = true;
            const message = typeof event.data.message === "string" ? event.data.message : "The AI stream failed.";
            setMessages((current) => current.map((m) => (m.id === assistantId ? { ...m, status: "failed", error: message } : m)));
          }
        },
        controller.signal,
      );
      if (!streamError) {
        setMessages((current) => current.map((m) => (m.id === assistantId ? { ...m, status: undefined } : m)));
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ["conversations"] }),
          queryClient.invalidateQueries({ queryKey: ["conversation", conversationId] }),
          queryClient.invalidateQueries({ queryKey: libraryKeys.sources }),
        ]);
      }
    } catch (error) {
      const aborted = (error as { name?: string }).name === "AbortError";
      setMessages((current) =>
        current.map((m) =>
          m.id === assistantId
            ? { ...m, status: aborted ? "stopped" : "failed", error: aborted ? undefined : getErrorMessage(error) }
            : m,
        ),
      );
    } finally {
      abortRef.current = null;
      setStreaming(false);
    }
  }

  function retry(messageId: string) {
    if (streaming) return;
    const index = messages.findIndex((m) => m.id === messageId);
    const previous = index > 0 ? messages[index - 1] : null;
    if (!previous || previous.role !== "user") return;
    setMessages((current) => current.slice(0, index));
    void send(previous.content);
  }

  async function copy(content: string) {
    await navigator.clipboard.writeText(content);
    setCopied(content);
  }

  const topicName = tree.topics.find((topic) => topic.id === topicId)?.name;
  const suggestions = tree.topics.slice(0, 4).map((topic) => `Explain "${topic.name}" from my material.`);

  return (
    <div className="immersive min-h-[calc(100vh-8rem)] rounded-[1.75rem] border border-border bg-bg text-text">
      <h1 className="sr-only">AI Teacher</h1>
      <div className="grid min-h-[calc(100vh-8rem)] lg:grid-cols-[220px_minmax(0,1fr)_280px]">
        <aside aria-label="Conversation history" className="border-b border-border p-4 lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between gap-2">
            <p className="meta text-muted">History</p>
            <Button variant="ghost" size="sm" onClick={() => newConversation.mutate()} disabled={newConversation.isPending} aria-label="New conversation">
              <MessageSquarePlus size={16} />
            </Button>
          </div>
          {newConversation.isError ? <p className="mt-3 text-xs text-error">{getErrorMessage(newConversation.error)}</p> : null}
          <div className="mt-4 space-y-2">
            {conversations.isLoading ? <LoadingState label="Loading conversations…" /> : null}
            {conversations.isError ? <ErrorState error={conversations.error} retry={() => void conversations.refetch()} /> : null}
            {conversations.data?.length ? (
              conversations.data.map((conversation) => (
                <div key={conversation.id} className={`group flex items-center gap-1 rounded-xl border px-3 py-2 ${conversation.id === activeConversation ? "border-border bg-[color-mix(in_srgb,var(--ghost)_10%,transparent)]" : "border-transparent"}`}>
                  <button
                    type="button"
                    className="focus-ring min-w-0 flex-1 truncate rounded text-left text-sm text-muted hover:text-text"
                    onClick={() => router.push(`/teacher?conversation=${conversation.id}${topicId ? `&topic=${topicId}` : ""}`)}
                  >
                    {conversation.title}
                  </button>
                  <button
                    type="button"
                    className="focus-ring rounded p-1 text-muted opacity-60 hover:text-error group-hover:opacity-100"
                    onClick={() => deleteConversation.mutate(conversation.id)}
                    aria-label={`Delete conversation ${conversation.title}`}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))
            ) : !conversations.isLoading ? <p className="text-sm leading-6 text-muted">No conversations yet. Ask your first question.</p> : null}
          </div>
          {deleteConversation.isError ? <p className="mt-3 text-xs text-error">{getErrorMessage(deleteConversation.error)}</p> : null}
        </aside>

        <section className="flex min-h-[60vh] flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
            <div className="flex flex-wrap gap-1 rounded-full border border-border p-1" role="tablist" aria-label="Teaching mode">
              {modes.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={mode === item.id}
                  title={item.hint}
                  disabled={streaming}
                  onClick={() => setMode(item.id)}
                  className={`focus-ring rounded-full px-3 py-1.5 text-xs transition ${mode === item.id ? "bg-ghost text-charcoal" : "text-muted hover:text-text"}`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            {topicName ? <Badge>Topic · {topicName}</Badge> : <Badge>All sources</Badge>}
          </div>

          {aiStatus.isLoading ? <LoadingState label="Checking AI setup…" /> : null}
          {aiStatus.isError ? <ErrorState error={aiStatus.error} retry={() => void aiStatus.refetch()} /> : null}
          {aiStatus.data && !aiStatus.data.configured ? (
            <div className="p-6">
              <Card className="border-[color-mix(in_srgb,var(--warning)_40%,transparent)] p-8">
                <p className="meta text-warning">AI setup needed</p>
                <h2 className="display-serif mt-4 text-4xl">Connect a key to start.</h2>
                <p className="mt-4 max-w-xl text-sm leading-7 text-muted">{aiStatus.data.message}</p>
                <p className="mt-4 text-sm leading-6 text-muted">Add <code className="font-mono text-text">GEMINI_API_KEY</code> to <code className="font-mono text-text">apps/api/.env</code>, then restart the API. No canned answers are shown in its place.</p>
              </Card>
            </div>
          ) : (
            <>
              <div className="flex-1 space-y-6 overflow-auto px-5 py-6">
                {messages.length === 0 ? (
                  <div className="relative flex min-h-[46vh] flex-col items-center justify-center overflow-hidden text-center">
                    <HeroSceneLazy />
                    <div className="relative z-10 max-w-2xl">
                      <p className="meta text-muted">02 / AI Teacher</p>
                      <h2 className="display-serif mt-5 text-[clamp(2.6rem,6vw,5rem)]">What shall we <em>study?</em></h2>
                      <p className="mt-5 text-sm leading-7 text-muted">Ask about anything in your own material. Answers are streamed, cited, and grounded in what you added.</p>
                      <div className="mt-7 flex flex-wrap justify-center gap-2">
                        {suggestions.length ? (
                          suggestions.map((suggestion) => (
                            <button key={suggestion} type="button" onClick={() => setInput(suggestion)} className="focus-ring rounded-full border border-border px-4 py-2 text-xs text-muted hover:text-text">
                              {suggestion}
                            </button>
                          ))
                        ) : (
                          <Link href="/library" className="focus-ring rounded-full border border-border px-4 py-2 text-xs text-muted hover:text-text">
                            Add a topic in your Library first
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  messages.map((message) => (
                    <article key={message.id} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[88%] rounded-2xl border px-5 py-4 ${message.role === "user" ? "border-border bg-[color-mix(in_srgb,var(--ghost)_8%,transparent)]" : "border-transparent bg-transparent"}`}>
                        <p className="meta mb-3 text-muted">{message.role === "user" ? "You" : "Rowiee"}</p>
                        {message.content ? <Markdown>{message.content}</Markdown> : null}
                        {message.status === "streaming" ? <span className="ml-1 inline-block h-4 w-1 animate-pulse bg-ghost" aria-label="Streaming" /> : null}
                        {message.sourceRefs.length ? (
                          <div className="mt-4 flex flex-wrap gap-2">
                            {message.sourceRefs.map((ref, i) => (
                              <button key={`${ref.id}-${i}`} type="button" onClick={() => setSelectedRef(ref)} className="focus-ring rounded-full border border-border px-3 py-1 text-[0.7rem] text-muted hover:text-text" title={ref.filename}>
                                {ref.filename} · chunk {ref.chunk_index + 1}
                              </button>
                            ))}
                          </div>
                        ) : null}
                        {message.error ? <p className="mt-3 text-sm text-error">{message.error} The answer was not saved.</p> : null}
                        {message.status === "stopped" ? <p className="mt-3 text-xs text-muted">Stopped before completion. Nothing was saved.</p> : null}
                        {message.role === "assistant" && message.content && message.status !== "streaming" ? (
                          <div className="mt-4 flex gap-2">
                            <Button variant="ghost" size="sm" onClick={() => void copy(message.content)} aria-label="Copy answer">
                              {copied === message.content ? <Check size={13} /> : <Copy size={13} />} Copy
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => retry(message.id)} aria-label="Regenerate answer" disabled={streaming}>
                              <RotateCcw size={13} /> Retry
                            </Button>
                          </div>
                        ) : null}
                      </div>
                    </article>
                  ))
                )}
              </div>
              <div className="border-t border-border p-5">
                {aiStatus.data && !aiStatus.data.configured ? null : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void send(input);
                    }}
                    className="flex items-end gap-3"
                  >
                    <Textarea
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          void send(input);
                        }
                      }}
                      placeholder="Ask about your material…"
                      aria-label="Message"
                      className="min-h-20 bg-[color-mix(in_srgb,var(--ghost)_5%,transparent)]"
                    />
                    {streaming ? (
                      <Button type="button" variant="secondary" onClick={() => abortRef.current?.abort()} aria-label="Stop generating"><Square size={15} /> Stop</Button>
                    ) : (
                      <Button type="submit" disabled={!input.trim()}>Send</Button>
                    )}
                  </form>
                )}
              </div>
            </>
          )}
        </section>

        <aside aria-label="Sources" className="border-t border-border p-4 lg:border-t-0 lg:border-l">
          <p className="meta text-muted">Sources</p>
          {selectedRef ? (
            <Card className="mt-4 p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-sm font-medium">{selectedRef.filename}</p>
                <button type="button" onClick={() => setSelectedRef(null)} className="focus-ring rounded text-xs text-muted" aria-label="Close source chunk">Close</button>
              </div>
              <p className="meta mt-2 text-muted">Chunk {selectedRef.chunk_index + 1} · rank {Number(selectedRef.rank).toFixed(3)}</p>
              <p className="mt-4 max-h-72 overflow-auto whitespace-pre-wrap text-xs leading-6 text-muted">{selectedRef.text}</p>
            </Card>
          ) : null}
          <form className="mt-5 flex gap-2" onSubmit={(e) => { e.preventDefault(); setSearchTerm(search); }}>
            <input value={search} onChange={(e) => setSearch(e.target.value)} className="focus-ring min-w-0 flex-1 rounded-xl border border-border bg-transparent px-3 py-2 text-sm" placeholder="Search your sources" aria-label="Search sources" />
            <Button type="submit" size="sm" variant="ghost" disabled={!search.trim()} aria-label="Run source search"><Search size={15} /></Button>
          </form>
          {retrieval.isLoading ? <LoadingState label="Searching…" /> : null}
          {retrieval.isError ? <ErrorState error={retrieval.error} retry={() => void retrieval.refetch()} /> : null}
          <div className="mt-4 space-y-2">
            {retrieval.data?.map((chunk) => (
              <button
                key={chunk.id}
                type="button"
                onClick={() => setSelectedRef(chunk)}
                className="focus-ring block w-full rounded-xl border border-border p-3 text-left text-xs leading-6 text-muted hover:text-text"
              >
                <span className="meta block text-muted">{chunk.filename} · {chunk.chunk_index + 1}</span>
                <span className="mt-2 line-clamp-3 block">{chunk.text}</span>
              </button>
            ))}
            {!searchTerm && !sources.data?.length ? <p className="text-sm leading-6 text-muted">No sources yet. Upload a syllabus to ground the teacher.</p> : null}
          </div>
          {sources.data?.length ? (
            <div className="mt-6 border-t border-border pt-4">
              <p className="meta text-muted">Library sources</p>
              <ul className="mt-3 space-y-2 text-xs text-muted">
                {sources.data.slice(0, 6).map((source) => (
                  <li key={source.id} className="truncate">{source.filename} · {source.status}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}

export default function TeacherPage() {
  return (
    <AppShell>
      <AuthGate index="02 / Teacher" title="Study with your teacher." description="Sign in to ask questions grounded in your own material.">
        <Suspense fallback={<LoadingState label="Opening your teacher…" />}>
          <TeacherContent />
        </Suspense>
      </AuthGate>
    </AppShell>
  );
}
