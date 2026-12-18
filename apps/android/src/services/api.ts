/** Typed REST client. The token lives in SecureStore; API keys never do. */

import * as SecureStore from 'expo-secure-store';

import type {
  Assessment,
  Attempt,
  Challenge,
  ChallengeEvaluation,
  ChatOut,
  Dashboard,
  Department,
  HealthResponse,
  Lesson,
  Mastery,
  Preferences,
  Provider,
  Roadmap,
  Session,
  Subject,
  Syllabus,
  TokenResponse,
  User,
  WeakTopic,
} from '@/types/api';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://10.42.42.1:8000';
const TOKEN_KEY = 'rowiee_access_token';

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function getToken(): Promise<string | null> {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function setToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function clearToken(): Promise<void> {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  form?: FormData;
  auth?: boolean;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, form, auth = true } = options;
  const headers: Record<string, string> = {};
  if (auth) {
    const token = await getToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }
  if (body !== undefined && !form) {
    headers['Content-Type'] = 'application/json';
  }

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: form ?? (body !== undefined ? JSON.stringify(body) : undefined),
    });
  } catch {
    throw new ApiError('Cannot reach the backend. Check that uvicorn is running.');
  }

  if (!response.ok) {
    let detail = `Request failed (HTTP ${response.status})`;
    try {
      const payload = (await response.json()) as { detail?: unknown };
      if (typeof payload.detail === 'string') {
        detail = payload.detail;
      }
    } catch {
      // keep the generic message
    }
    throw new ApiError(detail, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

export const api = {
  health: () => request<HealthResponse>('/health', { auth: false }),
  register: (payload: {
    email: string;
    password: string;
    display_name: string;
    learning_goals?: string[];
  }) =>
    request<TokenResponse>('/api/v1/auth/register', {
      method: 'POST',
      body: payload,
      auth: false,
    }),
  login: (email: string, password: string) =>
    request<TokenResponse>('/api/v1/auth/login', {
      method: 'POST',
      body: { email, password },
      auth: false,
    }),
  me: () => request<User>('/api/v1/auth/me'),
  preferences: () => request<Preferences>('/api/v1/auth/preferences'),
  updatePreferences: (payload: Partial<Preferences>) =>
    request<Preferences>('/api/v1/auth/preferences', { method: 'PUT', body: payload }),
  departments: () => request<Department[]>('/api/v1/subjects/departments'),
  subjects: () => request<Subject[]>('/api/v1/subjects'),
  createSubject: (payload: { department_id: string; name: string; description?: string }) =>
    request<Subject>('/api/v1/subjects', { method: 'POST', body: payload }),
  archiveSubject: (id: string) =>
    request<Subject>(`/api/v1/subjects/${id}`, { method: 'DELETE' }),
  syllabuses: (subjectId?: string) =>
    request<Syllabus[]>(`/api/v1/curriculum/syllabuses${subjectId ? `?subject_id=${subjectId}` : ''}`),
  createSyllabus: (payload: {
    subject_id: string;
    title: string;
    source_type: string;
    text: string;
  }) => request<Syllabus>('/api/v1/curriculum/syllabus', { method: 'POST', body: payload }),
  generateCurriculum: (payload: { subject_id: string; request: string }) =>
    request<Syllabus>('/api/v1/curriculum/generate', { method: 'POST', body: payload }),
  uploadSyllabus: (subjectId: string, title: string, file: { uri: string; name: string; type?: string }) => {
    const form = new FormData();
    form.append('subject_id', subjectId);
    form.append('title', title);
    form.append('file', {
      uri: file.uri,
      name: file.name,
      type: file.type ?? 'application/octet-stream',
    } as unknown as Blob);
    return request<Syllabus>('/api/v1/curriculum/upload', { method: 'POST', form });
  },
  roadmap: (syllabusId: string) =>
    request<Roadmap>(`/api/v1/curriculum/${syllabusId}/roadmap`),
  approveRoadmap: (syllabusId: string) =>
    request<Syllabus>(`/api/v1/curriculum/${syllabusId}/approve`, { method: 'POST' }),
  generateLesson: (topicId: string, style = 'simple', message?: string) =>
    request<Lesson>('/api/v1/learning/lessons', {
      method: 'POST',
      body: { topic_id: topicId, style, message },
    }),
  lessons: (topicId?: string) =>
    request<Lesson[]>(`/api/v1/learning/lessons${topicId ? `?topic_id=${topicId}` : ''}`),
  chat: (payload: { message: string; topic_id?: string; session_id?: string }) =>
    request<ChatOut>('/api/v1/learning/chat', { method: 'POST', body: payload }),
  sessions: () => request<Session[]>('/api/v1/learning/sessions'),
  mastery: (topicId: string) =>
    request<Mastery>(`/api/v1/learning/topics/${topicId}/mastery`),
  generateAssessment: (payload: {
    topic_id?: string;
    subject_id?: string;
    level?: string;
    count?: number;
    time_limit_minutes?: number;
  }) => request<Assessment>('/api/v1/assessments/generate', { method: 'POST', body: payload }),
  assessments: () => request<Assessment[]>('/api/v1/assessments'),
  submitAttempt: (assessmentId: string, answers: { question_id: string; response: string; time_seconds: number }[]) =>
    request<Attempt>(`/api/v1/assessments/${assessmentId}/attempts`, {
      method: 'POST',
      body: { answers },
    }),
  attempts: () => request<Attempt[]>('/api/v1/assessments/attempts'),
  weakTopics: () => request<WeakTopic[]>('/api/v1/assessments/weak-topics'),
  dashboard: () => request<Dashboard>('/api/v1/analytics/dashboard'),
  masteryList: () => request<Mastery[]>('/api/v1/analytics/mastery'),
  generateChallenge: () => request<Challenge>('/api/v1/challenges/generate', { method: 'POST' }),
  challenges: () => request<Challenge[]>('/api/v1/challenges'),
  acceptChallenge: (id: string) =>
    request<Challenge>(`/api/v1/challenges/${id}/accept`, { method: 'POST' }),
  completeTask: (challengeId: string, taskId: string) =>
    request<ChallengeTaskResponse>(`/api/v1/challenges/${challengeId}/tasks/${taskId}/complete`, {
      method: 'POST',
    }),
  submitChallenge: (id: string, content: string) =>
    request<ChallengeEvaluation>(`/api/v1/challenges/${id}/submit`, {
      method: 'POST',
      body: { content },
    }),
  providers: () => request<Provider[]>('/api/v1/config/providers'),
  exportData: () => request<Record<string, unknown>>('/api/v1/account/export'),
  deleteAccount: () => request<{ status: string }>('/api/v1/account', { method: 'DELETE' }),
};

interface ChallengeTaskResponse {
  id: string;
  title: string;
  description: string;
  position: number;
  is_complete: boolean;
}

export function topicsOf(roadmap: Roadmap) {
  return roadmap.units.flatMap((unit) =>
    unit.chapters.flatMap((chapter) => chapter.topics),
  );
}
