/** Response types mirroring backend Pydantic contracts. */

export interface HealthResponse {
  status: 'ok';
  service: string;
  version: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}

export interface User {
  id: string;
  email: string;
  display_name: string;
  created_at: string;
}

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
  created_at: string;
}

export interface Syllabus {
  id: string;
  subject_id: string;
  title: string;
  source_type: string;
  status: string;
  created_at: string;
}

export interface Topic {
  id: string;
  title: string;
  description: string;
  position: number;
  mandatory: boolean;
  status: string;
}

export interface Chapter {
  id: string;
  title: string;
  position: number;
  mandatory: boolean;
  topics: Topic[];
}

export interface Unit {
  id: string;
  title: string;
  position: number;
  mandatory: boolean;
  chapters: Chapter[];
}

export interface Roadmap {
  syllabus_id: string;
  status: string;
  units: Unit[];
  coverage: {
    total_topics: number;
    mastered_topics: number;
    coverage_percent: number;
  };
}

export interface Lesson {
  id: string;
  topic_id: string;
  title: string;
  content: {
    title: string;
    summary: string;
    prerequisites: string[];
    steps: string[];
    examples: string[];
    comprehension_questions: string[];
  };
  provider: string;
  model: string;
  created_at: string;
}

export interface ChatOut {
  session_id: string;
  reply: string;
  provider: string;
  model: string;
}

export interface Session {
  id: string;
  topic_id: string;
  transcript: { role: string; content: unknown }[];
  provider: string;
  created_at: string;
}

export interface Mastery {
  topic_id: string;
  title: string;
  score: number;
  evidence_count: number;
  needs_revision: boolean;
}

export interface Question {
  id: string;
  prompt: string;
  question_type: string;
  options: string[];
}

export interface Assessment {
  id: string;
  title: string;
  level: string;
  time_limit_minutes: number;
  questions: Question[];
}

export interface AnswerFeedback {
  question_id: string;
  score: number;
  is_correct: boolean;
  feedback: string;
  evaluation_type: string;
}

export interface Attempt {
  id: string;
  assessment_id: string;
  total_score: number;
  max_score: number;
  status: string;
  feedback: AnswerFeedback[];
  weak_topics: string[];
}

export interface WeakTopic {
  topic_id: string;
  title: string;
  score: number;
  mistake_count: number;
}

export interface PlanItem {
  topic_id: string;
  title: string;
  action: string;
  reason: string;
}

export interface Revision {
  topic_id: string;
  due_at: string;
  stage: number;
}

export interface Dashboard {
  greeting: string;
  plan: PlanItem[];
  subject_progress: {
    subject_id: string;
    name: string;
    total_topics: number;
    mastered_topics: number;
  }[];
  mastery: Mastery[];
  pending_assessments: number;
  revisions: Revision[];
  challenge: { id: string; title: string; deadline: string; status: string } | null;
}

export interface ChallengeTask {
  id: string;
  title: string;
  description: string;
  position: number;
  is_complete: boolean;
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

export interface ChallengeEvaluation {
  score: number;
  max_score: number;
  feedback: string;
  evaluation_type: string;
}

export interface Provider {
  name: string;
  display_name: string;
  enabled: boolean;
  capabilities: { structured: boolean; live_model?: boolean; streaming?: boolean };
}

export interface Preferences {
  learning_goals: string[];
  preferred_style: string;
  daily_minutes: number;
  theme: string;
}
