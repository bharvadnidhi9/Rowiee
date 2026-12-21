"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, Plus, Trash2 } from "lucide-react";
import { AppShell } from "@/components/shell/app-shell";
import { AuthGate } from "@/components/auth-gate";
import { useAuth } from "@/components/auth-provider";
import { useTheme } from "@/components/theme-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { Markdown } from "@/components/ui/markdown";
import { ErrorState, LoadingState, PageHeader } from "@/components/ui/states";
import { api, getErrorMessage, unwrap } from "@/lib/api";
import { useTopicTree } from "@/hooks/use-library";
import type { Activity, Bookmark, Note } from "@/lib/api-types";

type Tab = "notes" | "bookmarks" | "history" | "profile";

function MySpaceContent() {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<Tab>("notes");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [noteTopic, setNoteTopic] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [bookmarkLabel, setBookmarkLabel] = useState("");
  const [bookmarkTopic, setBookmarkTopic] = useState("");
  const [exportError, setExportError] = useState<unknown>(null);
  const [exporting, setExporting] = useState(false);

  const tree = useTopicTree();
  const notes = useQuery<Note[]>({
    queryKey: ["notes"],
    queryFn: async () => (await unwrap(api.GET("/api/notes"))) as Note[],
  });
  const bookmarks = useQuery<Bookmark[]>({
    queryKey: ["bookmarks"],
    queryFn: async () => (await unwrap(api.GET("/api/bookmarks"))) as Bookmark[],
  });
  const activity = useQuery<Activity[]>({
    queryKey: ["progress", "activity"],
    queryFn: async () => (await unwrap(api.GET("/api/progress/activity", { params: { query: { limit: 30 } } }))) as Activity[],
  });
  const conversations = useQuery({
    queryKey: ["conversations"],
    queryFn: () => unwrap(api.GET("/api/conversations")),
  });

  const saveNote = useMutation({
    mutationFn: () =>
      editing
        ? unwrap(api.PATCH("/api/notes/{note_id}", {
            params: { path: { note_id: editing } },
            body: { title, content, topic_id: noteTopic || null },
          }))
        : unwrap(api.POST("/api/notes", { body: { title, content, topic_id: noteTopic || null } })),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["notes"] });
      setTitle("");
      setContent("");
      setNoteTopic("");
      setEditing(null);
    },
  });
  const deleteNote = useMutation({
    mutationFn: (id: string) => unwrap(api.DELETE("/api/notes/{note_id}", { params: { path: { note_id: id } } })),
    onSuccess: async () => queryClient.invalidateQueries({ queryKey: ["notes"] }),
  });
  const addBookmark = useMutation({
    mutationFn: () => unwrap(api.POST("/api/bookmarks", { body: { label: bookmarkLabel, topic_id: bookmarkTopic } })),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["bookmarks"] });
      setBookmarkLabel("");
      setBookmarkTopic("");
    },
  });
  const deleteBookmark = useMutation({
    mutationFn: (id: string) => unwrap(api.DELETE("/api/bookmarks/{bookmark_id}", { params: { path: { bookmark_id: id } } })),
    onSuccess: async () => queryClient.invalidateQueries({ queryKey: ["bookmarks"] }),
  });

  async function exportData() {
    setExporting(true);
    setExportError(null);
    try {
      const payload = await unwrap(api.GET("/api/export"));
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "rowiee-export.json";
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      setExportError(error);
    } finally {
      setExporting(false);
    }
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: "notes", label: "Notes" },
    { id: "bookmarks", label: "Bookmarks" },
    { id: "history", label: "History" },
    { id: "profile", label: "Profile" },
  ];

  return (
    <div className="mx-auto max-w-[1500px] space-y-8">
      <PageHeader
        index="07 / My Space"
        title={<>Make it <em>yours</em>.</>}
        description="Notes, bookmarks, history, preferences, and a full export of the data you created."
        actions={<Button variant="secondary" disabled={exporting} onClick={() => void exportData()}><Download size={15} aria-hidden="true" /> Export my data</Button>}
      />
      {exportError ? <p className="text-sm text-error" role="alert">{getErrorMessage(exportError)}</p> : null}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="My Space sections">
        {tabs.map((item) => (
          <Button key={item.id} role="tab" aria-selected={tab === item.id} size="sm" variant={tab === item.id ? "primary" : "secondary"} onClick={() => setTab(item.id)}>
            {item.label}
          </Button>
        ))}
      </div>

      {tab === "notes" ? (
        <div className="grid gap-6 lg:grid-cols-[380px_minmax(0,1fr)]">
          <Card className="p-6">
            <p className="meta text-muted">{editing ? "Edit note" : "New note"}</p>
            <form className="mt-5 space-y-4" onSubmit={(e) => { e.preventDefault(); if (title.trim() || content.trim()) saveNote.mutate(); }}>
              <Field label="Title"><Input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={300} placeholder="Untitled note" /></Field>
              <Field label="Topic (optional)">
                <select value={noteTopic} onChange={(e) => setNoteTopic(e.target.value)} className="focus-ring h-12 w-full rounded-xl border border-border bg-bg-elevated px-3 text-sm" aria-label="Note topic">
                  <option value="">No topic</option>
                  {tree.topics.map((topic) => <option key={topic.id} value={topic.id}>{topic.name}</option>)}
                </select>
              </Field>
              <Field label="Content (Markdown)">
                <Textarea value={content} onChange={(e) => setContent(e.target.value)} className="min-h-64 font-mono text-sm" placeholder="Write what you want to remember…" />
              </Field>
              <div className="flex gap-2">
                <Button type="submit" disabled={saveNote.isPending || (!title.trim() && !content.trim())}>{editing ? "Save note" : "Add note"}</Button>
                {editing ? <Button type="button" variant="ghost" onClick={() => { setEditing(null); setTitle(""); setContent(""); }}>Cancel</Button> : null}
              </div>
            </form>
            {saveNote.isError ? <p className="mt-4 text-sm text-error">{getErrorMessage(saveNote.error)}</p> : null}
          </Card>
          <div className="space-y-4">
            {notes.isLoading ? <LoadingState label="Loading notes…" /> : null}
            {notes.isError ? <ErrorState error={notes.error} retry={() => void notes.refetch()} /> : null}
            {notes.data?.map((note) => (
              <Card key={note.id} className="p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-2xl tracking-[-0.02em]">{note.title || "Untitled note"}</h3>
                    <p className="meta mt-2 text-muted">Updated {new Date(note.updated_at).toLocaleString()}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="ghost" onClick={() => { setEditing(note.id); setTitle(note.title); setContent(note.content); setNoteTopic(note.topic_id ?? ""); }}>Edit</Button>
                    <Button size="sm" variant="ghost" onClick={() => deleteNote.mutate(note.id)} aria-label={`Delete note ${note.title}`}><Trash2 size={14} /></Button>
                  </div>
                </div>
                {note.content ? <div className="mt-5 border-t border-border pt-5"><Markdown>{note.content}</Markdown></div> : null}
              </Card>
            ))}
            {notes.data?.length ? null : !notes.isLoading ? <Card className="p-10"><p className="text-sm leading-7 text-muted">No notes yet. Write the first one on the left.</p></Card> : null}
            {deleteNote.isError ? <p className="text-sm text-error">{getErrorMessage(deleteNote.error)}</p> : null}
          </div>
        </div>
      ) : null}

      {tab === "bookmarks" ? (
        <div className="grid gap-6 lg:grid-cols-[380px_minmax(0,1fr)]">
          <Card className="p-6">
            <p className="meta text-muted">Bookmark a topic</p>
            <form className="mt-5 space-y-4" onSubmit={(e) => { e.preventDefault(); if (bookmarkTopic) addBookmark.mutate(); }}>
              <Field label="Topic">
                <select value={bookmarkTopic} onChange={(e) => setBookmarkTopic(e.target.value)} className="focus-ring h-12 w-full rounded-xl border border-border bg-bg-elevated px-3 text-sm" aria-label="Topic to bookmark">
                  <option value="">Choose a topic</option>
                  {tree.topics.map((topic) => <option key={topic.id} value={topic.id}>{topic.name}</option>)}
                </select>
              </Field>
              <Field label="Label (optional)"><Input value={bookmarkLabel} onChange={(e) => setBookmarkLabel(e.target.value)} maxLength={300} placeholder="Why you saved it" /></Field>
              <Button type="submit" disabled={!bookmarkTopic || addBookmark.isPending}><Plus size={15} aria-hidden="true" /> Add bookmark</Button>
            </form>
            {addBookmark.isError ? <p className="mt-4 text-sm text-error">{getErrorMessage(addBookmark.error)}</p> : null}
            {!tree.topics.length ? <p className="mt-4 text-sm leading-6 text-muted">No topics yet. Bookmarks point to topics you created or confirmed.</p> : null}
          </Card>
          <Card className="p-6">
            <p className="meta text-muted">Saved topics</p>
            {bookmarks.isLoading ? <LoadingState label="Loading bookmarks…" /> : null}
            {bookmarks.isError ? <ErrorState error={bookmarks.error} retry={() => void bookmarks.refetch()} /> : null}
            <ul className="mt-5 space-y-3">
              {bookmarks.data?.map((bookmark) => {
                const topic = tree.topics.find((item) => item.id === bookmark.topic_id);
                return (
                  <li key={bookmark.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-4">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{bookmark.label || topic?.name || "Saved topic"}</p>
                      <p className="text-xs text-muted">{topic?.name ?? "Topic unavailable"}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {topic ? <Link href={`/teacher?topic=${topic.id}`} className="focus-ring rounded text-xs text-muted hover:text-text">Study</Link> : null}
                      <Button size="sm" variant="ghost" onClick={() => deleteBookmark.mutate(bookmark.id)} aria-label={`Delete bookmark ${bookmark.label || "topic"}`}><Trash2 size={13} /></Button>
                    </div>
                  </li>
                );
              })}
            </ul>
            {bookmarks.data?.length ? null : !bookmarks.isLoading ? <p className="mt-5 text-sm leading-7 text-muted">No bookmarks yet.</p> : null}
            {deleteBookmark.isError ? <p className="mt-4 text-sm text-error">{getErrorMessage(deleteBookmark.error)}</p> : null}
          </Card>
        </div>
      ) : null}

      {tab === "history" ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-6">
            <p className="meta text-muted">Conversations</p>
            <ul className="mt-5 space-y-3">
              {conversations.data?.map((conversation) => (
                <li key={conversation.id}>
                  <Link href={`/teacher?conversation=${conversation.id}`} className="focus-ring block rounded-xl border border-border p-4 text-sm hover:text-text">
                    {conversation.title}
                    <span className="meta ml-3 text-muted">{conversation.mode}</span>
                  </Link>
                </li>
              ))}
              {conversations.data?.length ? null : <li className="text-sm leading-7 text-muted">No conversations yet.</li>}
            </ul>
          </Card>
          <Card className="p-6">
            <p className="meta text-muted">Activity</p>
            <ul className="mt-5 space-y-3">
              {activity.data?.map((event) => (
                <li key={event.id} className="flex items-center justify-between gap-3 rounded-xl border border-border p-4">
                  <span className="text-sm">{event.event_type}</span>
                  <span className="meta text-muted">{new Date(event.created_at).toLocaleString()}</span>
                </li>
              ))}
              {activity.data?.length ? null : <li className="text-sm leading-7 text-muted">No activity yet.</li>}
            </ul>
          </Card>
        </div>
      ) : null}

      {tab === "profile" ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-6">
            <p className="meta text-muted">Profile</p>
            <dl className="mt-5 space-y-4 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-muted">Name</dt><dd>{user?.name || "—"}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-muted">Email</dt><dd className="truncate">{user?.email}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-muted">Timezone</dt><dd>{user?.timezone}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-muted">Joined</dt><dd>{user ? new Date(user.created_at).toLocaleDateString() : "—"}</dd></div>
            </dl>
            <p className="mt-6 text-xs leading-6 text-muted">Profile fields are set when you register. Timezone drives the honest streak calculation.</p>
          </Card>
          <Card className="p-6">
            <p className="meta text-muted">Preferences</p>
            <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Theme preference">
              <Button size="sm" variant={theme === "dark" ? "primary" : "secondary"} onClick={() => setTheme("dark")}>Dark</Button>
              <Button size="sm" variant={theme === "light" ? "primary" : "secondary"} onClick={() => setTheme("light")}>Light</Button>
            </div>
            <div className="mt-8 border-t border-border pt-6">
              <Badge tone="neutral">Data stays yours</Badge>
              <p className="mt-4 text-sm leading-7 text-muted">Export includes every row scoped to your account. Nothing is seeded and nothing is shared between users.</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Button size="sm" variant="secondary" disabled={exporting} onClick={() => void exportData()}><Download size={14} aria-hidden="true" /> Export JSON</Button>
                <Button size="sm" variant="ghost" onClick={() => void logout()}>Sign out</Button>
              </div>
            </div>
          </Card>
        </div>
      ) : null}
    </div>
  );
}

export default function SpacePage() {
  return (
    <AppShell>
      <AuthGate index="07 / My Space" title="Your own space." description="Sign in to write notes, save bookmarks, review history, and export your data.">
        <MySpaceContent />
      </AuthGate>
    </AppShell>
  );
}
