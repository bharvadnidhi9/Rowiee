"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FileUp, FolderPlus, Plus, Trash2, Upload } from "lucide-react";
import { AppShell } from "@/components/shell/app-shell";
import { AuthGate } from "@/components/auth-gate";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { TiltCard } from "@/components/ui/tilt-card";
import { ErrorState, LoadingState, PageHeader } from "@/components/ui/states";
import { api, getErrorMessage, unwrap, uploadSource } from "@/lib/api";
import { libraryKeys, useSources, useSpaces, useSubjects, useChapters, useTopics } from "@/hooks/use-library";
import type { Chapter, Space, Subject, Topic } from "@/lib/api-types";

function InlineError({ error }: { error: unknown }) {
  if (!error) return null;
  return <p className="mt-3 text-sm text-error" role="alert">{getErrorMessage(error)}</p>;
}

function CreateSpaceForm({ onDone }: { onDone: (id: string) => void }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: () => unwrap(api.POST("/api/spaces", { body: { name, description } })),
    onSuccess: async (space) => {
      await queryClient.invalidateQueries({ queryKey: libraryKeys.spaces });
      setName("");
      setDescription("");
      onDone(space.id as string);
    },
  });
  return (
    <Card className="p-6">
      <p className="meta text-muted">New Space</p>
      <form
        className="mt-5 grid gap-4 md:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) mutation.mutate();
        }}
      >
        <Field label="Name"><Input value={name} onChange={(e) => setName(e.target.value)} maxLength={200} required placeholder="e.g. Cell biology" /></Field>
        <Field label="Description"><Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What is this space for?" /></Field>
        <div className="flex items-end gap-3 md:col-span-2">
          <Button type="submit" disabled={mutation.isPending || !name.trim()}>Create Space</Button>
        </div>
      </form>
      <InlineError error={mutation.error} />
    </Card>
  );
}

function UploadCard({ spaces }: { spaces: Space[] }) {
  const [spaceId, setSpaceId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const queryClient = useQueryClient();

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const source = await uploadSource(file, spaceId || null);
      await queryClient.invalidateQueries({ queryKey: libraryKeys.sources });
      router.push(`/upload?source=${(source as { id: string }).id}`);
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <TiltCard className="p-6 md:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="meta text-muted">01 / Bring your material</p>
          <h2 className="display-serif mt-4 text-4xl">Upload a syllabus</h2>
          <p className="mt-3 max-w-lg text-sm leading-7 text-muted">
            PDF, DOCX or TXT. Rowiee extracts the text, proposes a structure, and saves nothing until you confirm it.
          </p>
        </div>
        <Upload className="text-muted" size={28} aria-hidden="true" />
      </div>
      <div
        className="mt-6 rounded-2xl border border-dashed border-border px-5 py-10 text-center"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void handleFile(e.dataTransfer.files[0]);
        }}
      >
        <FileUp className="mx-auto text-muted" size={28} aria-hidden="true" />
        <p className="mt-4 text-sm text-muted">Drop a file here or choose one below.</p>
        <input
          ref={input}
          type="file"
          accept=".pdf,.docx,.txt,.md,.png,.jpg,.jpeg,.webp"
          className="sr-only"
          aria-label="Syllabus file"
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />
        <Button className="mt-5" variant="secondary" size="sm" disabled={busy} onClick={() => input.current?.click()}>
          {busy ? "Uploading…" : "Choose a file"}
        </Button>
        <div className="mx-auto mt-5 max-w-sm text-left">
          <Field label="Save into Space (optional)">
            <select
              value={spaceId}
              onChange={(e) => setSpaceId(e.target.value)}
              className="focus-ring h-11 w-full rounded-xl border border-border bg-bg-elevated px-3 text-sm"
              aria-label="Target Space"
            >
              <option value="">No Space yet</option>
              {spaces.map((space) => <option key={space.id} value={space.id}>{space.name}</option>)}
            </select>
          </Field>
        </div>
      </div>
      <InlineError error={error} />
    </TiltCard>
  );
}

function TopicList({ chapter }: { chapter: Chapter }) {
  const queryClient = useQueryClient();
  const topics = useTopics(chapter.id);
  const [name, setName] = useState("");
  const create = useMutation({
    mutationFn: () => unwrap(api.POST("/api/chapters/{chapter_id}/topics", { params: { path: { chapter_id: chapter.id } }, body: { name } })),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: libraryKeys.topics(chapter.id) });
      setName("");
    },
  });
  const remove = useMutation({
    mutationFn: (id: string) => unwrap(api.DELETE("/api/topics/{topic_id}", { params: { path: { topic_id: id } } })),
    onSuccess: async () => queryClient.invalidateQueries({ queryKey: libraryKeys.topics(chapter.id) }),
  });

  return (
    <div className="mt-4 border-l border-border pl-5">
      {topics.isLoading ? <LoadingState label="Loading topics…" /> : null}
      {topics.isError ? <InlineError error={topics.error} /> : null}
      {topics.data?.length ? (
        <ul className="space-y-2">
          {topics.data.map((topic: Topic) => (
            <li key={topic.id} className="flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm hover:bg-[color-mix(in_srgb,var(--sage)_10%,transparent)]">
              <Link href={`/teacher?topic=${topic.id}`} className="focus-ring rounded text-text hover:underline">{topic.name}</Link>
              <Button variant="ghost" size="sm" onClick={() => remove.mutate(topic.id)} aria-label={`Delete topic ${topic.name}`}>
                <Trash2 size={14} aria-hidden="true" />
              </Button>
            </li>
          ))}
        </ul>
      ) : !topics.isLoading ? <p className="py-2 text-sm text-muted">No topics yet. Add the first one below.</p> : null}
      <form className="mt-3 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); if (name.trim()) create.mutate(); }}>
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Add a topic" maxLength={300} className="max-w-xs" aria-label={`New topic in ${chapter.name}`} />
        <Button type="submit" size="sm" variant="secondary" disabled={!name.trim() || create.isPending}><Plus size={14} aria-hidden="true" /> Add topic</Button>
      </form>
      <InlineError error={create.error ?? remove.error} />
    </div>
  );
}

function ChapterList({ subject }: { subject: Subject }) {
  const queryClient = useQueryClient();
  const chapters = useChapters(subject.id);
  const [name, setName] = useState("");
  const [bulk, setBulk] = useState("");
  const [bulkChapter, setBulkChapter] = useState("");
  const create = useMutation({
    mutationFn: () => unwrap(api.POST("/api/subjects/{subject_id}/chapters", { params: { path: { subject_id: subject.id } }, body: { name } })),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: libraryKeys.chapters(subject.id) });
      setName("");
    },
  });
  const bulkImport = useMutation({
    mutationFn: () => unwrap(api.POST("/api/chapters/{chapter_id}/topics/bulk", { params: { path: { chapter_id: bulkChapter } }, body: { text: bulk } })),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: libraryKeys.topics(bulkChapter) });
      setBulk("");
    },
  });
  const remove = useMutation({
    mutationFn: (id: string) => unwrap(api.DELETE("/api/chapters/{chapter_id}", { params: { path: { chapter_id: id } } })),
    onSuccess: async () => queryClient.invalidateQueries({ queryKey: libraryKeys.chapters(subject.id) }),
  });

  return (
    <div className="mt-4 border-l border-border pl-5">
      {chapters.isLoading ? <LoadingState label="Loading chapters…" /> : null}
      {chapters.isError ? <InlineError error={chapters.error} /> : null}
      {chapters.data?.map((chapter) => (
        <div key={chapter.id} className="mb-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-base font-medium text-text">{chapter.name}</p>
            <Button variant="ghost" size="sm" onClick={() => remove.mutate(chapter.id)} aria-label={`Delete chapter ${chapter.name}`}>
              <Trash2 size={14} aria-hidden="true" />
            </Button>
          </div>
          <TopicList chapter={chapter} />
        </div>
      ))}
      {chapters.data?.length ? null : !chapters.isLoading ? <p className="py-2 text-sm text-muted">No chapters yet. Add one below.</p> : null}
      <form className="mt-3 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); if (name.trim()) create.mutate(); }}>
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Add a chapter" maxLength={200} className="max-w-xs" aria-label={`New chapter in ${subject.name}`} />
        <Button type="submit" size="sm" variant="secondary" disabled={!name.trim() || create.isPending}><Plus size={14} aria-hidden="true" /> Add chapter</Button>
      </form>
      {chapters.data?.length ? (
        <div className="mt-4 rounded-xl border border-border p-4">
          <p className="meta text-muted">Paste a list of topics</p>
          <div className="mt-3 grid gap-3 md:grid-cols-[minmax(0,1fr)_auto]">
            <select value={bulkChapter} onChange={(e) => setBulkChapter(e.target.value)} className="focus-ring h-11 rounded-xl border border-border bg-bg-elevated px-3 text-sm" aria-label="Chapter for pasted topics">
              <option value="">Choose a chapter</option>
              {chapters.data.map((chapter) => <option key={chapter.id} value={chapter.id}>{chapter.name}</option>)}
            </select>
            <Textarea value={bulk} onChange={(e) => setBulk(e.target.value)} placeholder={"One topic per line"} className="min-h-20 md:col-span-2" aria-label="Topics to import" />
          </div>
          <Button className="mt-3" size="sm" variant="secondary" disabled={!bulk.trim() || !bulkChapter || bulkImport.isPending} onClick={() => bulkImport.mutate()}>Import topics</Button>
          <InlineError error={bulkImport.error} />
        </div>
      ) : null}
      <InlineError error={create.error ?? remove.error} />
    </div>
  );
}

function SubjectList({ space }: { space: Space }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const subjects = useSubjects(space.id);
  const [name, setName] = useState("");
  const removeSpace = useMutation({
    mutationFn: () => unwrap(api.DELETE("/api/spaces/{space_id}", { params: { path: { space_id: space.id } } })),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: libraryKeys.spaces });
      router.push("/library");
    },
  });
  const create = useMutation({
    mutationFn: () => unwrap(api.POST("/api/spaces/{space_id}/subjects", { params: { path: { space_id: space.id } }, body: { name } })),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: libraryKeys.subjects(space.id) });
      setName("");
    },
  });
  const remove = useMutation({
    mutationFn: (id: string) => unwrap(api.DELETE("/api/subjects/{subject_id}", { params: { path: { subject_id: id } } })),
    onSuccess: async () => queryClient.invalidateQueries({ queryKey: libraryKeys.subjects(space.id) }),
  });

  return (
    <div className="mt-5 border-t border-border pt-6">
      <div className="flex items-center justify-between gap-3">
        <p className="meta text-muted">02 / Structure</p>
        <Button variant="ghost" size="sm" onClick={() => removeSpace.mutate()} aria-label={`Delete space ${space.name}`}><Trash2 size={14} aria-hidden="true" /> Delete Space</Button>
      </div>
      {subjects.isLoading ? <LoadingState label="Loading subjects…" /> : null}
      {subjects.isError ? <InlineError error={subjects.error} /> : null}
      {subjects.data?.map((subject) => (
        <div key={subject.id} className="mt-5 rounded-xl border border-border p-5">
          <div className="flex items-center justify-between gap-3">
            <h4 className="font-display text-2xl tracking-[-0.02em]">{subject.name}</h4>
            <Button variant="ghost" size="sm" onClick={() => remove.mutate(subject.id)} aria-label={`Delete subject ${subject.name}`}><Trash2 size={14} aria-hidden="true" /></Button>
          </div>
          <ChapterList subject={subject} />
        </div>
      ))}
      {subjects.data?.length ? null : !subjects.isLoading ? <p className="mt-4 text-sm text-muted">No subjects yet. Add one to begin building this Space.</p> : null}
      <form className="mt-5 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); if (name.trim()) create.mutate(); }}>
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Add a subject" maxLength={200} className="max-w-xs" aria-label={`New subject in ${space.name}`} />
        <Button type="submit" size="sm" variant="secondary" disabled={!name.trim() || create.isPending}><Plus size={14} aria-hidden="true" /> Add subject</Button>
      </form>
      <InlineError error={create.error ?? remove.error ?? removeSpace.error} />
    </div>
  );
}

function LibraryContent() {
  const router = useRouter();
  const params = useSearchParams();
  const selectedSpace = params.get("space");
  const showCreate = params.get("create") === "1";
  const spaces = useSpaces();
  const sources = useSources();

  useEffect(() => {
    if (!selectedSpace && spaces.data?.length) {
      router.replace(`/library?space=${spaces.data[0].id}`, { scroll: false });
    }
  }, [selectedSpace, spaces.data, router]);

  const active = spaces.data?.find((space) => space.id === selectedSpace);

  return (
    <div className="mx-auto max-w-[1600px] space-y-8">
      <PageHeader
        index="01 / Library"
        title={<>Your <em>library</em>.</>}
        description="Everything here comes from you. Add a Space, build its structure by hand, or upload a syllabus and review what Rowiee finds."
        actions={
          <>
            <Button onClick={() => router.push("/library?create=1")}><FolderPlus size={15} aria-hidden="true" /> New Space</Button>
            <Button variant="secondary" onClick={() => router.push("/upload")}><Upload size={15} aria-hidden="true" /> Upload syllabus</Button>
          </>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        <div className="space-y-5">
          {showCreate ? <CreateSpaceForm onDone={(id) => router.push(`/library?space=${id}`)} /> : null}
          <Card className="p-5">
            <p className="meta text-muted">Spaces</p>
            {spaces.isLoading ? <LoadingState label="Loading Spaces…" /> : null}
            {spaces.isError ? <ErrorState error={spaces.error} retry={() => void spaces.refetch()} /> : null}
            {spaces.data?.length ? (
              <nav className="mt-4 space-y-2" aria-label="Spaces">
                {spaces.data.map((space, i) => (
                  <button
                    key={space.id}
                    type="button"
                    onClick={() => router.push(`/library?space=${space.id}`)}
                    className={`focus-ring flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left text-sm transition ${space.id === selectedSpace ? "border-border bg-[color-mix(in_srgb,var(--sage)_14%,transparent)] text-text" : "border-transparent text-muted hover:bg-[color-mix(in_srgb,var(--sage)_10%,transparent)]"}`}
                  >
                    <span className="meta">{String(i + 1).padStart(2, "0")}</span>
                    <span className="min-w-0 flex-1 truncate">{space.name}</span>
                  </button>
                ))}
              </nav>
            ) : !spaces.isLoading ? (
              <p className="mt-4 text-sm leading-7 text-muted">No Spaces yet. Create one or upload a syllabus to start.</p>
            ) : null}
          </Card>
          <UploadCard spaces={spaces.data ?? []} />
          {sources.data?.length ? (
            <Card className="p-5">
              <p className="meta text-muted">Recent sources</p>
              <ul className="mt-4 space-y-2">
                {sources.data.slice(0, 5).map((source) => (
                  <li key={source.id}>
                    <Link href={`/upload?source=${source.id}`} className="focus-ring rounded text-sm text-muted hover:text-text">
                      {source.filename} <Badge className="ml-2">{source.status}</Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}
        </div>
        <div>
          {active ? (
            <Card className="p-6 md:p-8">
              <p className="meta text-muted">Space / {active.position + 1}</p>
              <h2 className="display-serif mt-4 text-5xl">{active.name}</h2>
              {active.description ? <p className="mt-3 text-muted">{active.description}</p> : null}
              <SubjectList space={active} />
            </Card>
          ) : (
            <EmptyState
              index="01 / Empty library"
              title={<>Start with <em>nothing</em>.</>}
              description="There are no preset subjects or questions in Rowiee. Create a Space for whatever you want to learn, or upload your own syllabus."
              action={
                <>
                  <Button onClick={() => router.push("/library?create=1")}>Create a Space</Button>
                  <Button variant="secondary" onClick={() => router.push("/upload")}>Upload a syllabus</Button>
                </>
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default function LibraryPage() {
  return (
    <AppShell>
      <AuthGate index="01 / Library" title="Build your library." description="Sign in to create Spaces and add your own material.">
        <Suspense fallback={<LoadingState label="Opening your library…" />}>
          <LibraryContent />
        </Suspense>
      </AuthGate>
    </AppShell>
  );
}
