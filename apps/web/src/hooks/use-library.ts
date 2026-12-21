"use client";

import { useQueries, useQuery } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/api";
import type { Chapter, Source, Space, Subject, Topic } from "@/lib/api-types";

export const libraryKeys = {
  spaces: ["spaces"] as const,
  subjects: (spaceId: string) => ["subjects", spaceId] as const,
  chapters: (subjectId: string) => ["chapters", subjectId] as const,
  topics: (chapterId: string) => ["topics", chapterId] as const,
  sources: ["sources"] as const,
};

export function useSpaces(enabled = true) {
  return useQuery<Space[]>({
    queryKey: libraryKeys.spaces,
    queryFn: async () => (await unwrap(api.GET("/api/spaces"))) as Space[],
    enabled,
  });
}

export function useSubjects(spaceId?: string | null) {
  return useQuery<Subject[]>({
    queryKey: libraryKeys.subjects(spaceId ?? "none"),
    queryFn: async () =>
      (await unwrap(api.GET("/api/spaces/{space_id}/subjects", { params: { path: { space_id: spaceId! } } }))) as Subject[],
    enabled: Boolean(spaceId),
  });
}

export function useChapters(subjectId?: string | null) {
  return useQuery<Chapter[]>({
    queryKey: libraryKeys.chapters(subjectId ?? "none"),
    queryFn: async () =>
      (await unwrap(api.GET("/api/subjects/{subject_id}/chapters", { params: { path: { subject_id: subjectId! } } }))) as Chapter[],
    enabled: Boolean(subjectId),
  });
}

export function useTopics(chapterId?: string | null) {
  return useQuery<Topic[]>({
    queryKey: libraryKeys.topics(chapterId ?? "none"),
    queryFn: async () =>
      (await unwrap(api.GET("/api/chapters/{chapter_id}/topics", { params: { path: { chapter_id: chapterId! } } }))) as Topic[],
    enabled: Boolean(chapterId),
  });
}

export function useTopicTree(enabled = true) {
  const spaces = useSpaces(enabled);
  const subjectQueries = useQueries({
    queries: (spaces.data ?? []).map((space) => ({
      queryKey: libraryKeys.subjects(space.id),
      queryFn: async () =>
        (await unwrap(api.GET("/api/spaces/{space_id}/subjects", { params: { path: { space_id: space.id } } }))) as Subject[],
      enabled,
    })),
  });
  const subjects = subjectQueries.flatMap((query) => query.data ?? []);
  const chapterQueries = useQueries({
    queries: subjects.map((subject) => ({
      queryKey: libraryKeys.chapters(subject.id),
      queryFn: async () =>
        (await unwrap(api.GET("/api/subjects/{subject_id}/chapters", { params: { path: { subject_id: subject.id } } }))) as Chapter[],
      enabled,
    })),
  });
  const chapters = chapterQueries.flatMap((query) => query.data ?? []);
  const topicQueries = useQueries({
    queries: chapters.map((chapter) => ({
      queryKey: libraryKeys.topics(chapter.id),
      queryFn: async () =>
        (await unwrap(api.GET("/api/chapters/{chapter_id}/topics", { params: { path: { chapter_id: chapter.id } } }))) as Topic[],
      enabled,
    })),
  });
  const topics = topicQueries.flatMap((query) => query.data ?? []);
  return {
    spaces: spaces.data ?? [],
    subjects,
    chapters,
    topics,
    isLoading: spaces.isLoading || subjectQueries.some((q) => q.isLoading) || chapterQueries.some((q) => q.isLoading) || topicQueries.some((q) => q.isLoading),
    isError: spaces.isError || subjectQueries.some((q) => q.isError) || chapterQueries.some((q) => q.isError) || topicQueries.some((q) => q.isError),
    error: spaces.error ?? subjectQueries.find((q) => q.error)?.error ?? chapterQueries.find((q) => q.error)?.error ?? topicQueries.find((q) => q.error)?.error,
  };
}

export function useSources(enabled = true) {
  return useQuery<Source[]>({
    queryKey: libraryKeys.sources,
    queryFn: async () => (await unwrap(api.GET("/api/sources"))) as Source[],
    enabled,
  });
}
