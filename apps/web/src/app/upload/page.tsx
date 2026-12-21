"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, Check, GitMerge, Scissors, Trash2 } from "lucide-react";
import { AppShell } from "@/components/shell/app-shell";
import { AuthGate } from "@/components/auth-gate";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { ErrorState, LoadingState, PageHeader } from "@/components/ui/states";
import { api, getErrorMessage, unwrap } from "@/lib/api";
import { libraryKeys } from "@/hooks/use-library";
import type { Source, Space, Structure, StructureNode } from "@/lib/api-types";

type Tree = StructureNode[];

function cloneTree(tree: Tree): Tree {
  return tree.map((node) => ({ ...node, children: cloneTree(node.children ?? []) }));
}

function updateAt(tree: Tree, path: number[], fn: (node: StructureNode) => StructureNode): Tree {
  const next = cloneTree(tree);
  let cursor: Tree = next;
  for (const index of path.slice(0, -1)) {
    cursor = cursor[index].children ?? [];
  }
  const last = path[path.length - 1];
  cursor[last] = fn(cursor[last]);
  return next;
}

function removeAt(tree: Tree, path: number[]): Tree {
  const next = cloneTree(tree);
  if (path.length === 1) return next.filter((_, i) => i !== path[0]);
  let cursor: Tree = next;
  for (const index of path.slice(0, -1)) cursor = cursor[index].children ?? [];
  cursor.splice(path[path.length - 1], 1);
  return next;
}

function move(tree: Tree, path: number[], delta: number): Tree {
  const next = cloneTree(tree);
  const parentPath = path.slice(0, -1);
  let siblings: Tree = next;
  for (const index of parentPath) siblings = siblings[index].children ?? [];
  const from = path[path.length - 1];
  const to = from + delta;
  if (to < 0 || to >= siblings.length) return next;
  [siblings[from], siblings[to]] = [siblings[to], siblings[from]];
  return next;
}

function mergeWithPrevious(tree: Tree, path: number[]): Tree {
  const next = cloneTree(tree);
  const parentPath = path.slice(0, -1);
  let siblings: Tree = next;
  for (const index of parentPath) siblings = siblings[index].children ?? [];
  const index = path[path.length - 1];
  if (index === 0) return next;
  const previous = siblings[index - 1];
  previous.children = [...(previous.children ?? []), ...(siblings[index].children ?? [])];
  previous.name = `${previous.name} / ${siblings[index].name}`;
  siblings.splice(index, 1);
  return next;
}

function splitNode(tree: Tree, path: number[]): Tree {
  const next = cloneTree(tree);
  const parentPath = path.slice(0, -1);
  let siblings: Tree = next;
  for (const index of parentPath) siblings = siblings[index].children ?? [];
  const index = path[path.length - 1];
  const parts = siblings[index].name.split(/[,;]/).map((p) => p.trim()).filter(Boolean);
  if (parts.length < 2) return next;
  siblings.splice(index, 1, ...parts.map((name) => ({ ...siblings[index], name, children: [] })));
  return next;
}

function toConfirm(tree: Tree) {
  return tree.map((node) => ({
    id: node.id ?? undefined,
    name: node.name,
    children: (node.children ?? []).map((chapter) => ({
      id: chapter.id ?? undefined,
      name: chapter.name,
      children: (chapter.children ?? []).map((topic) => ({ id: topic.id ?? undefined, name: topic.name })),
    })),
  }));
}

function TreeEditor({ value, onChange }: { value: Tree; onChange: (next: Tree) => void }) {
  function renderNode(node: StructureNode, path: number[], depth: number) {
    return (
      <div key={`${path.join(".")}-${node.name}`} className="rounded-xl border border-border p-4">
        <div className="flex flex-wrap items-center gap-2">
          <Input
            value={node.name}
            onChange={(e) => onChange(updateAt(value, path, (n) => ({ ...n, name: e.target.value })))}
            className="h-10 min-w-0 flex-1"
            aria-label={`Rename ${node.name}`}
          />
          <Badge tone={(node.confidence ?? 1) >= 0.7 ? "success" : "warning"}>
            {Math.round((node.confidence ?? 1) * 100)}%
          </Badge>
          <Button variant="ghost" size="sm" onClick={() => onChange(move(value, path, -1))} aria-label={`Move ${node.name} up`}><ArrowUp size={14} /></Button>
          <Button variant="ghost" size="sm" onClick={() => onChange(move(value, path, 1))} aria-label={`Move ${node.name} down`}><ArrowDown size={14} /></Button>
          <Button variant="ghost" size="sm" onClick={() => onChange(mergeWithPrevious(value, path))} aria-label={`Merge ${node.name} with previous`}><GitMerge size={14} /></Button>
          <Button variant="ghost" size="sm" onClick={() => onChange(splitNode(value, path))} aria-label={`Split ${node.name}`}><Scissors size={14} /></Button>
          <Button variant="ghost" size="sm" onClick={() => onChange(removeAt(value, path))} aria-label={`Delete ${node.name}`}><Trash2 size={14} /></Button>
        </div>
        {depth < 2 ? (
          <div className="mt-3 space-y-2 border-l border-border pl-4">
            {(node.children ?? []).map((child, i) => renderNode(child, [...path, i], depth + 1))}
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                onChange(
                  updateAt(value, path, (n) => ({
                    ...n,
                    children: [...(n.children ?? []), { name: depth === 0 ? "New chapter" : "New topic", confidence: 1, children: [] }],
                  })),
                )
              }
            >
              Add {depth === 0 ? "chapter" : "topic"}
            </Button>
          </div>
        ) : null}
      </div>
    );
  }

  return <div className="space-y-3">{value.map((node, i) => renderNode(node, [i], 0))}</div>;
}

function ReviewContent() {
  const router = useRouter();
  const params = useSearchParams();
  const sourceId = params.get("source");
  const queryClient = useQueryClient();
  const [tree, setTree] = useState<Tree | null>(null);
  const [spaceId, setSpaceId] = useState("");

  const source = useQuery<Source>({
    queryKey: ["source", sourceId],
    queryFn: () => unwrap(api.GET("/api/sources/{source_id}", { params: { path: { source_id: sourceId! } } })) as Promise<Source>,
    enabled: Boolean(sourceId),
  });
  const structure = useQuery<Structure>({
    queryKey: ["structure", sourceId],
    queryFn: () => unwrap(api.GET("/api/sources/{source_id}/structure", { params: { path: { source_id: sourceId! } } })) as Promise<Structure>,
    enabled: Boolean(sourceId),
  });
  const chunks = useQuery({
    queryKey: ["chunks", sourceId],
    queryFn: () => unwrap(api.GET("/api/sources/{source_id}/chunks", { params: { path: { source_id: sourceId! } } })),
    enabled: Boolean(sourceId),
  });
  const spaces = useQuery<Space[]>({
    queryKey: libraryKeys.spaces,
    queryFn: async () => (await unwrap(api.GET("/api/spaces"))) as Space[],
  });

  useEffect(() => {
    if (structure.data && !tree) setTree(cloneTree(structure.data.subjects));
    if (source.data?.space_id && !spaceId) setSpaceId(source.data.space_id);
  }, [structure.data, source.data, tree, spaceId]);

  const confirm = useMutation({
    mutationFn: () =>
      unwrap(
        api.POST("/api/sources/{source_id}/confirm", {
          params: { path: { source_id: sourceId! } },
          body: { space_id: spaceId, subjects: toConfirm(tree ?? []) },
        }),
      ),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: libraryKeys.spaces }),
        queryClient.invalidateQueries({ queryKey: libraryKeys.sources }),
        queryClient.invalidateQueries({ queryKey: ["source", sourceId] }),
      ]);
      router.push(`/library?space=${spaceId}`);
    },
  });

  if (!sourceId) {
    return (
      <>
        <h1 className="sr-only">Upload review</h1>
        <EmptyState
          index="01 / Upload review"
          title={<>Choose a <em>source</em>.</>}
          description="Upload a syllabus from the Library, then review the structure Rowiee proposes before anything is saved."
          action={<Link href="/library"><Button>Go to Library</Button></Link>}
        />
      </>
    );
  }
  if (source.isLoading || structure.isLoading || chunks.isLoading) return <LoadingState label="Reading your source…" />;
  if (source.isError || structure.isError || chunks.isError) {
    return <ErrorState error={source.error ?? structure.error ?? chunks.error} retry={() => { void source.refetch(); void structure.refetch(); void chunks.refetch(); }} />;
  }

  const confirmed = source.data?.status === "confirmed";

  return (
    <div className="space-y-8">
      <PageHeader
        index="01 / Upload review"
        title={<>Review the <em>structure</em>.</>}
        description={`${source.data?.filename ?? "Source"} · ${structure.data?.method === "ai" ? "AI-structured" : "Heuristic-structured"}. Edit anything before it enters your library.`}
        actions={<Badge tone={confirmed ? "success" : "neutral"}>{source.data?.status}</Badge>}
      />
      {confirmed ? (
        <Card className="p-8">
          <p className="meta text-success">Confirmed</p>
          <h2 className="display-serif mt-4 text-4xl">This source is already in your library.</h2>
          <div className="mt-6"><Link href={`/library?space=${source.data?.space_id ?? ""}`}><Button>Open its Space</Button></Link></div>
        </Card>
      ) : (
        <>
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="max-h-[70vh] overflow-auto p-6">
              <p className="meta text-muted">Source text</p>
              <pre className="mt-5 whitespace-pre-wrap break-words font-mono text-xs leading-6 text-muted">{structure.data?.raw_text_preview || "No preview available."}</pre>
              <div className="mt-8 space-y-3 border-t border-border pt-5">
                <p className="meta text-muted">Chunks</p>
                {chunks.data?.map((chunk) => (
                  <details key={chunk.id} className="rounded-xl border border-border p-3">
                    <summary className="cursor-pointer text-sm text-text">Chunk {chunk.chunk_index + 1}</summary>
                    <p className="mt-3 text-xs leading-6 text-muted">{chunk.text}</p>
                  </details>
                ))}
              </div>
            </Card>
            <Card className="p-6">
              <div className="flex items-center justify-between gap-3">
                <p className="meta text-muted">Proposed structure</p>
                <span className="text-xs text-muted">{tree?.length ?? 0} subjects</span>
              </div>
              <div className="mt-5 max-h-[58vh] overflow-auto pr-2">
                {tree ? <TreeEditor value={tree} onChange={setTree} /> : <LoadingState label="Building structure…" />}
              </div>
            </Card>
          </div>
          <Card className="sticky bottom-4 z-20 flex flex-wrap items-center gap-4 p-5">
            <div className="min-w-52 flex-1">
              <p className="meta text-muted">Save into Space</p>
              <select
                value={spaceId}
                onChange={(e) => setSpaceId(e.target.value)}
                className="focus-ring mt-2 h-11 w-full rounded-xl border border-border bg-bg-elevated px-3 text-sm"
                aria-label="Space for confirmed structure"
              >
                <option value="">Choose a Space</option>
                {spaces.data?.map((space) => <option key={space.id} value={space.id}>{space.name}</option>)}
              </select>
            </div>
            <Button size="lg" disabled={!spaceId || !tree?.length || confirm.isPending} onClick={() => confirm.mutate()}>
              <Check size={16} aria-hidden="true" /> {confirm.isPending ? "Saving…" : "Confirm structure"}
            </Button>
            {!spaces.data?.length ? <Link href="/library?create=1" className="text-sm text-muted underline">Create a Space first</Link> : null}
            {confirm.error ? <p className="w-full text-sm text-error" role="alert">{getErrorMessage(confirm.error)}</p> : null}
          </Card>
        </>
      )}
    </div>
  );
}

export default function UploadPage() {
  return (
    <AppShell>
      <AuthGate index="01 / Upload" title="Review your syllabus." description="Sign in to upload and structure your own material.">
        <Suspense fallback={<LoadingState label="Opening upload review…" />}>
          <ReviewContent />
        </Suspense>
      </AuthGate>
    </AppShell>
  );
}
