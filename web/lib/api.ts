import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://10.42.42.1:8000/api/v1';

export const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface Department {
  id: string;
  code: string;
  name: string;
  description: string;
}

export interface Subject {
  id: string;
  name: string;
  description: string;
  department_id: string;
  status: string;
}

export interface Topic {
  id: string;
  subject_id: string;
  title: string;
  description: string;
  position: number;
  status: string;
  mandatory: boolean;
}

export interface Lesson {
  id: string;
  topic_id: string;
  title: string;
  content: Record<string, unknown>;
  provider: string;
  model: string;
}

export interface Assessment {
  id: string;
  title: string;
  level: string;
  time_limit_minutes: number;
  questions: Question[];
}

export interface Question {
  id: string;
  prompt: string;
  question_type: string;
  options: string[];
  correct_answer: string;
  explanation: string;
}

export interface DashboardData {
  greeting: string;
  plan: PlanItem[];
  subject_progress: SubjectProgress[];
  mastery: MasteryItem[];
  pending_assessments: number;
  revisions: RevisionItem[];
  challenge: ChallengeSummary | null;
}

export interface PlanItem {
  topic_id: string;
  title: string;
  action: string;
  reason: string;
}

export interface SubjectProgress {
  subject_id: string;
  name: string;
  mastered_topics: number;
  total_topics: number;
}

export interface MasteryItem {
  topic_id: string;
  title: string;
  score: number;
  evidence_count: number;
  needs_revision: boolean;
}

export interface RevisionItem {
  topic_id: string;
  due_at: string;
  stage: number;
}

export interface ChallengeSummary {
  id: string;
  title: string;
  deadline: string;
  status: string;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  objectives: string[];
  estimated_minutes: number;
  deadline: string;
  status: string;
  tasks: ChallengeTask[];
}

export interface ChallengeTask {
  id: string;
  title: string;
  description: string;
  position: number;
  is_complete: boolean;
}

export interface ChatMessage {
  message: string;
  topic_id?: string;
  session_id?: string;
}

export interface ChatResponse {
  session_id: string;
  reply: string;
  provider: string;
  model: string;
}

// API functions
export async function getDepartments(): Promise<Department[]> {
  const { data } = await api.get<Department[]>('/subjects/departments');
  return data;
}

export async function getSubjects(): Promise<Subject[]> {
  const { data } = await api.get<Subject[]>('/subjects');
  return data;
}

export async function getTopics(subjectId: string): Promise<Topic[]> {
  const { data } = await api.get<Topic[]>(`/curriculum/syllabuses?subject_id=${subjectId}`);
  return data;
}

export async function getDashboard(): Promise<DashboardData> {
  const { data } = await api.get<DashboardData>('/analytics/dashboard');
  return data;
}

export async function getLesson(topicId: string): Promise<Lesson> {
  const { data } = await api.post<Lesson>('/learning/lessons', { topic_id: topicId, style: 'simple' });
  return data;
}

export async function chatWithTeacher(payload: ChatMessage): Promise<ChatResponse> {
  const { data } = await api.post<ChatResponse>('/learning/chat', payload);
  return data;
}

export async function generateAssessment(topicId: string): Promise<Assessment> {
  const { data } = await api.post<Assessment>('/assessments/generate', {
    topic_id: topicId,
    level: 'concept',
    count: 5,
    time_limit_minutes: 10,
  });
  return data;
}

export async function getChallenges(): Promise<Challenge[]> {
  const { data } = await api.get<Challenge[]>('/challenges');
  return data;
}

export async function generateChallenge(): Promise<Challenge> {
  const { data } = await api.post<Challenge>('/challenges/generate');
  return data;
}

export async function healthCheck(): Promise<{ status: string }> {
  const { data } = await api.get<{ status: string }>('/health');
  return data;
}
