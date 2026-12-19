/* =========================================================================
   ROWIEE — Typed API Client
   Single REST client for all backend communication.
   No mock data in runtime. All calls go through the FastAPI backend.
   ========================================================================= */

const API_BASE = 'http://localhost:8000' + '/api/v1';
const REQUEST_TIMEOUT_MS = 10000;
const MAX_RETRIES = 2;

class ApiError extends Error {
  constructor(message, status, body) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

async function request(method, path, body = null) {
  const url = API_BASE + path;
  const headers = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('rowiee_token');
  if (token) headers.Authorization = `Bearer ${token}`;

  let lastError;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

      const res = await fetch(url, {
        method,
        headers,
        body: body ? JSON.stringify(body) : null,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      // Non-JSON responses (e.g. 204 No Content)
      if (res.status === 204) return null;

      let data = null;
      try {
        data = await res.json();
      } catch (_) {
        data = await res.text();
      }

      if (!res.ok) {
        throw new ApiError(
          typeof data === 'string' ? data : (data.detail || res.statusText),
          res.status,
          data,
        );
      }
      return data;
    } catch (err) {
      lastError = err;
      if (err.name === 'AbortError') {
        lastError = new ApiError('Request timed out', 0, null);
      }
      // Only retry idempotent GET requests on network errors
      if (method !== 'GET' || !(err instanceof TypeError)) break;
      await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
    }
  }
  throw lastError;
}

/** GET request with typed response */
async function apiGet(path) {
  return request('GET', path);
}

/** POST request with typed response */
async function apiPost(path, body) {
  return request('POST', path, body);
}

/** PUT request with typed response */
async function apiPut(path, body) {
  return request('PUT', path, body);
}

/** DELETE request */
async function apiDelete(path) {
  return request('DELETE', path);
}

/* =========================================================================
   Typed API methods matching backend endpoints
   ========================================================================= */

const api = {
  // Health & status
  health: () => apiGet('/health'),
  status: () => apiGet('/config/status'),

  // Auth
  register: (payload) => apiPost('/auth/register', payload),
  login: (payload) => apiPost('/auth/login', payload),

  // Departments / Subjects (legacy - kept for backward compatibility)
  getDepartments: () => apiGet('/subjects/departments'),
  getSubjects: () => apiGet('/subjects'),
  createSubject: (payload) => apiPost('/subjects', payload),

  // Spaces (new empty-first architecture)
  getSpaces: () => apiGet('/spaces/'),
  createSpace: (payload) => apiPost('/spaces/', payload),
  getSpace: (id) => apiGet(`/spaces/${id}`),
  updateSpace: (id, payload) => apiPut(`/spaces/${id}`, payload),
  deleteSpace: (id) => apiDelete(`/spaces/${id}`),

  // Subjects within a space
  getSubjectsBySpace: (spaceId) => apiGet(`/spaces/${spaceId}/subjects`),
  createSubjectInSpace: (spaceId, payload) => apiPost(`/spaces/${spaceId}/subjects`, payload),

  // Curriculum / Syllabus
  getSyllabuses: (subjectId) =>
    apiGet(`/curriculum/syllabuses?subject_id=${subjectId || ''}`),
  createSyllabus: (payload) => apiPost('/curriculum/syllabus', payload),
  generateCurriculum: (payload) => apiPost('/curriculum/generate', payload),
  getRoadmap: (syllabusId) => apiGet(`/curriculum/${syllabusId}/roadmap`),
  approveRoadmap: (syllabusId) =>
    apiPost(`/curriculum/${syllabusId}/approve`, undefined, { method: 'POST' }),

  // AI Teacher / Lessons
  generateLesson: (topicId, style = 'simple', message = null) =>
    apiPost('/learning/lessons', { topic_id: topicId, style, message }),
  chat: (message, topicId = null, sessionId = null) =>
    apiPost('/learning/chat', { message, topic_id: topicId, session_id: sessionId }),

  // Assessments
  generateAssessment: (payload) => apiPost('/assessments/generate', payload),
  submitAttempt: (assessmentId, answers) =>
    apiPost(`/assessments/${assessmentId}/attempts`, { answers }),

  // Challenges
  getChallenges: () => apiGet('/challenges'),
  generateChallenge: () => apiPost('/challenges/generate'),
  acceptChallenge: (id) => apiPost(`/challenges/${id}/accept`, undefined, { method: 'POST' }),
  completeTask: (challengeId, taskId) =>
    apiPost(`/challenges/${challengeId}/tasks/${taskId}/complete`, undefined, { method: 'POST' }),
  submitChallenge: (id, content) =>
    apiPost(`/challenges/${id}/submit`, { content }),

  // Analytics / Dashboard
  getDashboard: () => apiGet('/analytics/dashboard'),
};

// Expose api and ApiError globally
window.api = api;
window.ApiError = ApiError;
