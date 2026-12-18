/* ========================================
   ROWIEE — Main Application
   SPA Router, State Management, Page Renderers
   Backend-integrated (Phase B)
   ======================================== */

// API Configuration
const API_BASE = 'http://10.42.42.1:8000/api/v1';
const DEVICE_ID_KEY = 'rowiee_device_id';
const TOKEN_KEY = 'rowiee_token';

// Initialize application
async function initApp() {
  // Initialize mock data as fallback
  initMockData();

  // Initialize theme
  const savedTheme = localStorage.getItem('rowiee_theme');
  if (savedTheme) {
    AppState.theme = savedTheme;
    document.documentElement.setAttribute('data-theme', savedTheme);
    const toggle = document.getElementById('themeToggle');
    if (toggle) {
      const icon = toggle.querySelector('i');
      if (icon) {
        icon.className = savedTheme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
      }
    }
  }

  // Auto-authenticate device
  await autoAuthenticate();

  // Render initial page
  renderPage(AppState.currentPage || 'dashboard');
}

// ========================================
// Authentication (Device-based, no visible login)
// ========================================

async function autoAuthenticate() {
  let deviceId = localStorage.getItem(DEVICE_ID_KEY);
  let token = localStorage.getItem(TOKEN_KEY);

  if (!deviceId) {
    deviceId = 'device_' + Math.random().toString(36).substring(2, 15);
    localStorage.setItem(DEVICE_ID_KEY, deviceId);
  }

  // Try to login with device credentials
  try {
    const loginResp = await apiRequest('POST', '/auth/login', {
      email: deviceId + '@rowiee.local',
      password: deviceId,
    });
    if (loginResp.ok) {
      const data = await loginResp.json();
      localStorage.setItem(TOKEN_KEY, data.access_token);
      token = data.access_token;
    }
  } catch (e) {
    // Login failed, try to register
  }

  // If no token, register the device
  if (!token) {
    try {
      const regResp = await apiRequest('POST', '/auth/register', {
        email: deviceId + '@rowiee.local',
        password: deviceId,
        display_name: 'Learner',
        learning_goals: [],
        preferred_style: 'text',
        daily_minutes: 120,
      });
      if (regResp.ok) {
        const data = await regResp.json();
        localStorage.setItem(TOKEN_KEY, data.access_token);
        token = data.access_token;
      }
    } catch (e) {
      console.log('Registration failed, running in offline mode');
    }
  }

  AppState.token = token;
}

// API request helper with auth
async function apiRequest(method, path, body = null) {
  const url = API_BASE + path;
  const headers = {};
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    headers['Authorization'] = 'Bearer ' + token;
  }
  if (body) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : null,
  });

  return response;
}

async function apiJson(method, path, body = null) {
  const response = await apiRequest(method, path, body);
  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    throw new Error('API ' + method + ' ' + path + ' failed: ' + response.status + ' ' + errorText);
  }
  if (response.status === 204) {
    return null;
  }
  return await response.json();
}

// ========================================
// Application State
// ========================================

const AppState = {
  currentPage: 'dashboard',
  isLoading: false,
  theme: localStorage.getItem('rowiee_theme') || 'light',
  chatMessages: [],
  isChatSending: false,
  activeTopic: null,
  activeAssessment: null,
  activeChallenge: null,
  quizAnswers: {},
  quizCurrentQuestion: 0,
  quizScore: 0,
  quizStarted: false,
  quizCompleted: false,
  token: localStorage.getItem(TOKEN_KEY) || null,
};

// ========================================
// Navigation & Routing
// ========================================

function navigate(page, element) {
  AppState.currentPage = page;

  // Update active nav item
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.remove('bg-blue-50', 'text-blue-600', 'border-blue-200');
    item.classList.add('text-gray-600', 'border-transparent');
    const icon = item.querySelector('i');
    if (icon) {
      icon.classList.remove('text-blue-500');
      icon.classList.add('text-gray-400');
    }
  });

  if (element) {
    element.classList.remove('text-gray-600', 'border-transparent');
    element.classList.add('bg-blue-50', 'text-blue-600', 'border-blue-200');
    const icon = element.querySelector('i');
    if (icon) {
      icon.classList.remove('text-gray-400');
      icon.classList.add('text-blue-500');
    }
  }

  // Close mobile sidebar
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('mobileOverlay');
  if (sidebar) sidebar.classList.remove('open');
  if (overlay) overlay.classList.add('hidden');

  // Render page
  renderPage(page);

  // Update page title
  const titles = {
    dashboard: 'Dashboard',
    'learning-paths': 'My Learning',
    teacher: 'AI Teacher',
    planner: 'Study Planner',
    practice: 'Practice & Tests',
    mistakes: 'Mistake Notebook',
    challenges: 'Challenge of the Week',
    progress: 'Progress',
    'my-space': 'My Space'
  };
  document.title = `ROWIEE — ${titles[page] || 'Dashboard'}`;
}

function toggleMobileSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('mobileOverlay');
  sidebar.classList.toggle('open');
  overlay.classList.toggle('hidden');
}

function setTheme(theme) {
  AppState.theme = theme;
  localStorage.setItem('rowiee_theme', theme);
  document.documentElement.setAttribute('data-theme', theme);
  const toggle = document.getElementById('themeToggle');
  if (toggle) {
    const icon = toggle.querySelector('i');
    if (icon) {
      icon.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    }
  }
}

// ========================================
// Page Renderers
// ========================================

async function renderPage(page) {
  const main = document.getElementById('mainContent');
  if (!main) return;

  showLoading(main);

  // Small delay to show loading state
  await new Promise(resolve => setTimeout(resolve, 50));

  try {
    switch(page) {
      case 'dashboard':
        main.innerHTML = await renderDashboard();
        break;
      case 'learning-paths':
        main.innerHTML = await renderLearningPaths();
        break;
      case 'teacher':
        main.innerHTML = renderTeacher();
        break;
      case 'planner':
        main.innerHTML = await renderPlanner();
        break;
      case 'practice':
        main.innerHTML = await renderPractice();
        break;
      case 'mistakes':
        main.innerHTML = await renderMistakes();
        break;
      case 'challenges':
        main.innerHTML = await renderChallenges();
        break;
      case 'progress':
        main.innerHTML = await renderProgress();
        break;
      case 'my-space':
        main.innerHTML = await renderMySpace();
        break;
      default:
        main.innerHTML = await renderDashboard();
    }
  } catch (error) {
    console.error('Error rendering page:', error);
    main.innerHTML = `
      <div class="text-center py-10">
        <i class="fa-solid fa-triangle-exclamation text-orange-500 text-4xl mb-3"></i>
        <h3 class="text-lg font-bold text-gray-900 mb-1">Unable to load page</h3>
        <p class="text-sm text-gray-500">${error.message}</p>
        <button onclick="renderPage('dashboard')" class="mt-4 px-4 py-2 rounded-lg bg-blue-400 text-white text-sm font-medium hover:bg-blue-500 transition-colors">
          Return to Dashboard
        </button>
      </div>
    `;
  }
}

function showLoading(container) {
  container.innerHTML = `
    <div class="flex flex-col items-center justify-center h-64 text-gray-500">
      <div class="loading-spinner mb-3"></div>
      <p>Loading...</p>
    </div>
  `;
}

// ========================================
// Dashboard Page
// ========================================

async function renderDashboard() {
  let dashboardData = null;
  try {
    dashboardData = await apiJson('GET', '/analytics/dashboard');
  } catch (e) {
    console.log('Dashboard API failed, using mock data:', e.message);
  }

  const learner = JSON.parse(localStorage.getItem('rowiee_learner') || '{}') || MOCK_DATA.learner;
  const mastery = dashboardData?.mastery || JSON.parse(localStorage.getItem('rowiee_mastery') || '[]') || MOCK_DATA.mastery;
  const domains = JSON.parse(localStorage.getItem('rowiee_domains') || '[]') || MOCK_DATA.domains;
  const activities = dashboardData?.recent_activity || JSON.parse(localStorage.getItem('rowiee_activities') || '[]') || MOCK_DATA.activities;
  const revisions = dashboardData?.revisions || JSON.parse(localStorage.getItem('rowiee_revisions') || '[]') || MOCK_DATA.revisions;
  const pendingRevisions = revisions.filter(r => !r.completed).length;
  const pendingAssessments = dashboardData?.pending_assessments || 2;

  return `
    <div class="space-y-8">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-serif font-bold text-gray-900">Good morning, ${learner.name?.split(' ')[0] || 'Learner'}</h1>
          <p class="text-gray-600 mt-1">Ready to learn something today?</p>
        </div>
        <div class="flex items-center gap-3">
          <button class="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 text-sm font-medium shadow-sm hover:bg-gray-50 transition-colors" onclick="navigate('planner', this)">
            <i class="fa-solid fa-clock h-4 w-4"></i> Today's goal: ${learner.dailyGoalMinutes || 120} min
          </button>
          <button class="px-4 py-2 rounded-lg bg-blue-400 text-white text-sm font-medium shadow-sm hover:bg-blue-500 transition-colors" onclick="navigate('learning-paths', this)">
            Start Learning
          </button>
        </div>
      </div>

      <!-- Demo banner -->
      <div class="demo-banner">
        <i class="fa-solid fa-info-circle"></i>
        <span>Connected to ROWIEE backend API. Data syncs automatically.</span>
      </div>

      <!-- Study metrics -->
      <div class="grid-4">
        <div class="stat-card">
          <div class="stat-icon green">
            <i class="fa-solid fa-fire"></i>
          </div>
          <div class="stat-content">
            <h3>${learner.studyStreak || 5} days</h3>
            <p class="text-green-600 text-xs font-medium">Current streak</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon blue">
            <i class="fa-solid fa-clock"></i>
          </div>
          <div class="stat-content">
            <h3>${learner.totalStudyTimeHours || 4.5}h</h3>
            <p class="text-blue-600 text-xs font-medium">Total study time</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon violet">
            <i class="fa-solid fa-graduation-cap"></i>
          </div>
          <div class="stat-content">
            <h3>${mastery.filter(m => m.score >= 60).length}</h3>
            <p class="text-violet-600 text-xs font-medium">Topics mastered</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon orange">
            <i class="fa-solid fa-flask"></i>
          </div>
          <div class="stat-content">
            <h3>${pendingAssessments}</h3>
            <p class="text-orange-600 text-xs font-medium">Pending assessments</p>
          </div>
        </div>
      </div>

      <!-- Today's Plan -->
      <section class="card">
        <div class="card-header">
          <h2 class="card-title">Today's Plan</h2>
          <a href="#" onclick="navigate('planner', this)" class="text-sm font-medium text-blue-500 hover:text-blue-600">View full plan &rarr;</a>
        </div>
        <div class="space-y-3">
          ${(dashboardData?.plan || []).map(item => `
            <div class="flex items-center gap-4 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer">
              <span class="text-xs font-bold text-blue-500 bg-blue-50 px-2 py-1 rounded">${item.action}</span>
              <div class="flex-1">
                <p class="text-sm font-medium text-gray-900">${item.title}</p>
                <p class="text-xs text-gray-500">${item.reason}</p>
              </div>
            </div>
          `).join('')}
        </div>
      </section>

      <!-- Two columns -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div class="lg:col-span-2 space-y-6">
          <!-- Continue Learning -->
          <section class="card">
            <div class="card-header">
              <h2 class="card-title">Continue Learning</h2>
              <a href="#" onclick="navigate('learning-paths', this)" class="text-sm font-medium text-blue-500 hover:text-blue-600">All subjects &rarr;</a>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              ${(mastery || []).filter(t => t.score < 100 && t.score > 0).slice(0, 4).map(topic => `
                <div class="p-4 rounded-lg border border-gray-200 bg-white hover:shadow-md transition-colors cursor-pointer" onclick="startLesson('${topic.topicId}')">
                  <div class="flex items-center justify-between mb-3">
                    <span class="text-xs font-medium text-gray-500">${topic.topicTitle}</span>
                    <span class="text-xs font-bold text-gray-900">${topic.score || 0}%</span>
                  </div>
                  <div class="w-full bg-gray-100 rounded-full h-2">
                    <div class="bg-blue-400 h-2 rounded-full transition-all duration-500" style="width: ${topic.score || 0}%"></div>
                  </div>
                  <p class="text-sm text-gray-600 mt-2">${topic.topicTitle}</p>
                </div>
              `).join('')}
            </div>
          </section>

          <!-- Challenge of the Week -->
          <section class="card">
            <div class="card-header">
              <h2 class="card-title">Challenge of the Week</h2>
              <a href="#" onclick="navigate('challenges', this)" class="text-sm font-medium text-blue-500 hover:text-blue-600">View challenge &rarr;</a>
            </div>
            <div class="bg-blue-50 rounded-lg p-5 border border-blue-100">
              <h3 class="font-bold text-gray-900 mb-2">Analyze a Philosophical Argument</h3>
              <p class="text-gray-600 text-sm mb-4">Read the provided ethical dilemma and construct a well-reasoned argument.</p>
              <div class="flex items-center justify-between">
                <span class="text-xs font-medium text-blue-600 bg-blue-100 px-2 py-1 rounded">Logic &middot; 45 min</span>
                <span class="text-xs text-gray-500">Deadline: Sun, Dec 20</span>
              </div>
            </div>
          </section>
        </div>

        <!-- Sidebar: Learning Environments -->
        <div class="space-y-6">
          <section class="card">
            <h2 class="card-title mb-6">Learning Environments</h2>
            <div class="space-y-3">
              ${(domains || MOCK_DATA.domains).map(domain => `
                <a href="#" onclick="navigate('learning-paths', this)" class="flex items-center gap-4 p-3 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 hover:border-blue-200 transition-colors">
                  <div class="w-10 h-10 rounded-lg flex items-center justify-center" style="background: ${domain.color.replace('text-', '').replace('bg-', 'bg-').replace('600', '100')};">
                    <i class="fa-solid ${domain.icon} h-5 w-5 ${domain.color.split(' ')[0]}"></i>
                  </div>
                  <div>
                    <p class="text-sm font-medium text-gray-900">${domain.name}</p>
                    <p class="text-xs text-gray-500">${domain.progress}% complete</p>
                  </div>
                </a>
              `).join('')}
            </div>
          </section>

          <!-- Upcoming Revisions -->
          <section class="card">
            <h2 class="card-title mb-6">Upcoming Revisions</h2>
            <div class="space-y-3">
              ${revisions.filter(r => !r.completed).map(rev => `
                <div class="flex items-center justify-between p-2 rounded-lg border border-transparent hover:border-gray-200 transition-colors">
                  <p class="text-sm text-gray-900">${rev.topicTitle || rev.title}</p>
                  <p class="text-xs text-gray-500">${new Date(rev.dueAt).toLocaleDateString()}</p>
                </div>
              `).join('')}
              ${pendingRevisions === 0 ? '<p class="text-sm text-gray-500 text-center">No revisions due.</p>' : ''}
            </div>
          </section>
        </div>
      </div>

      <!-- Recent Activity -->
      <section class="card">
        <div class="flex items-center justify-between mb-6">
          <h2 class="card-title">Recent Activity</h2>
          <a href="#" onclick="navigate('my-space', this)" class="text-sm font-medium text-blue-500 hover:text-blue-600">View all &rarr;</a>
        </div>
        <div class="space-y-4">
          ${(activities || []).map(activity => `
            <div class="flex items-center gap-3 p-3 rounded-lg border border-transparent hover:bg-gray-50 transition-colors">
              <div class="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                <i class="fa-solid fa-${activity.type === 'lesson' ? 'graduation-cap' : activity.type === 'test' ? 'flask' : activity.type === 'revision' ? 'calendar' : 'trophy'} h-4 w-4"></i>
              </div>
              <div class="flex-1">
                <p class="text-sm text-gray-900">${activity.title}</p>
                <p class="text-xs text-gray-500">${activity.time}</p>
              </div>
              ${activity.score ? `<span class="text-sm font-medium text-green-600">${activity.score}</span>` : ''}
            </div>
          `).join('')}
        </div>
      </section>
    </div>
  `;
}

// ========================================
// Learning Paths Page
// ========================================

async function renderLearningPaths() {
  let domains = [];
  try {
    const subjects = await apiJson('GET', '/subjects');
    departments = await apiJson('GET', '/subjects/departments');
    // Convert subjects to domain format
    const domainMap = {};
    subjects.forEach(s => {
      if (!domainMap[s.department_id]) {
        domainMap[s.department_id] = {
          id: s.department_id,
          name: s.department_name || 'Department',
          description: '',
          icon: 'fa-book',
          color: 'text-blue-600 bg-blue-50',
          topics: 0,
          completed: 0,
          progress: 0,
          subjects: []
        };
      }
      domainMap[s.department_id].subjects.push(s);
    });
    domains = Object.values(domainMap);
  } catch (e) {
    console.log('Subjects API failed, using mock data:', e.message);
    domains = JSON.parse(localStorage.getItem('rowiee_domains') || '[]') || MOCK_DATA.domains;
  }

  return `
    <div class="space-y-8">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-serif font-bold text-gray-900">My Learning</h1>
          <p class="text-gray-600 mt-1">Select a learning environment to begin</p>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        ${domains.map(domain => `
          <div class="bg-white rounded-xl border border-gray-200 p-6 shadow-sm cursor-pointer hover:shadow-md transition-colors" onclick="selectDomain('${domain.id}')">
            <div class="flex items-center justify-between mb-6">
              <div class="w-12 h-12 rounded-xl ${domain.color} flex items-center justify-center group-hover:scale-110 transition-transform">
                <i class="fa-solid ${domain.icon} h-6 w-6"></i>
              </div>
              <i class="fa-solid fa-chevron-right h-4 w-4 text-gray-300 group-hover:text-blue-400 transition-colors"></i>
            </div>
            <h3 class="text-lg font-serif font-bold text-gray-900 mb-2">${domain.name}</h3>
            <p class="text-sm text-gray-600 mb-4 line-clamp-2">${domain.description || 'Learning environment'}</p>
            <div class="space-y-2">
              <div class="flex justify-between text-xs">
                <span class="text-gray-500">Topics</span>
                <span class="text-gray-900 font-medium">${domain.completed} / ${domain.topics}</span>
              </div>
              <div class="w-full bg-gray-100 rounded-full h-1.5">
                <div class="bg-blue-400 h-1.5 rounded-full transition-all duration-500" style="width: ${domain.progress}%"></div>
              </div>
              <p class="text-xs text-gray-500">${domain.progress}% complete</p>
            </div>
          </div>
        `).join('')}
      </div>

      <!-- Quick Access -->
      <section class="card">
        <h2 class="card-title mb-6">Quick Access</h2>
        <div class="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
          ${(JSON.parse(localStorage.getItem('rowiee_topics') || '[]') || MOCK_DATA.topics).map(topic => `
            <div class="bg-white rounded-lg border border-gray-200 p-4 shadow-sm cursor-pointer hover:shadow-md transition-colors" onclick="startLesson('${topic.id}')">
              <div class="flex items-center justify-between mb-2">
                <span class="text-xs font-medium text-gray-500">${topic.subjectName}</span>
                <span class="text-xs font-bold text-gray-900">${topic.progress}%</span>
              </div>
              <h4 class="text-sm font-medium text-gray-900 mb-1">${topic.title}</h4>
              <p class="text-xs text-gray-500 mb-3">${topic.status.replace('_', ' ')}</p>
              <div class="w-full bg-gray-100 rounded-full h-1">
                <div class="bg-blue-400 h-1 rounded-full" style="width: ${topic.progress}%"></div>
              </div>
            </div>
          `).join('')}
        </div>
      </section>
    </div>
  `;
}

function selectDomain(domainId) {
  const topics = JSON.parse(localStorage.getItem('rowiee_topics') || '[]') || MOCK_DATA.topics;
  const domainTopics = topics.filter(t => t.domainId === domainId);
  const domain = (JSON.parse(localStorage.getItem('rowiee_domains') || '[]') || MOCK_DATA.domains).find(d => d.id === domainId);
  
  const main = document.getElementById('mainContent');
  main.innerHTML = `
    <div class="space-y-8">
      <div class="flex items-center justify-between mb-6">
        <button onclick="navigate('learning-paths', this)" class="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <i class="fa-solid fa-arrow-left text-gray-500"></i>
        </button>
        <div>
          <h1 class="text-3xl font-serif font-bold text-gray-900">${domain.name}</h1>
          <p class="text-gray-600 mt-1">${domain.description}</p>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        ${domainTopics.map(topic => `
          <div class="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-colors cursor-pointer" onclick="startLesson('${topic.id}')">
            <div class="flex items-center justify-between mb-3">
              <div class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-lg ${topic.status === 'in_progress' ? 'bg-blue-100' : 'bg-white'} flex items-center justify-center">
                  <i class="fa-solid fa-play h-4 w-4 text-blue-600"></i>
                </div>
                <h3 class="font-semibold text-gray-900">${topic.title}</h3>
              </div>
              <span class="text-xs font-medium px-2 py-1 rounded ${topic.status === 'in_progress' ? 'text-blue-600 border-blue-200 bg-blue-50' : topic.status === 'needs_revision' ? 'text-orange-600 border-orange-200 bg-orange-50' : 'text-gray-400 border-gray-200'}"}>
                ${topic.status.replace('_', ' ')}
              </span>
            </div>
            <div class="w-full bg-gray-100 rounded-full h-2">
              <div class="h-2 rounded-full transition-all duration-500" style="width: ${topic.progress}%"></div>
            </div>
            <div class="flex items-center justify-between mt-3">
              <span class="text-xs text-gray-500">${topic.estimatedMinutes} min read</span>
              <i class="fa-solid fa-chevron-right h-3 w-3 text-gray-300"></i>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function startLesson(topicId) {
  const topics = JSON.parse(localStorage.getItem('rowiee_topics') || '[]') || MOCK_DATA.topics;
  const topic = topics.find(t => t.id === topicId);
  AppState.activeTopic = topic;
  
  const main = document.getElementById('mainContent');
  main.innerHTML = `
    <div class="space-y-8">
      <div class="flex items-center justify-between">
        <button onclick="navigate('learning-paths', this)" class="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <i class="fa-solid fa-arrow-left text-gray-500"></i>
        </button>
        <div>
          <h1 class="text-3xl font-serif font-bold text-gray-900">${topic.title}</h1>
          <p class="text-gray-600 mt-1">${topic.subjectName} &middot; ${topic.estimatedMinutes} min read</p>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div class="lg:col-span-2">
          <!-- Lesson Content -->
          <section class="card">
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-xl font-serif font-bold text-gray-900">Lesson Content</h2>
              <button class="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-sm font-medium text-blue-500 hover:bg-blue-50 transition-colors" onclick="openTeacherWithTopic('${topic.id}')">
                <i class="fa-solid fa-robot h-4 w-4 mr-2"></i> Ask Teacher
              </button>
            </div>
            
            <div class="prose max-w-none text-gray-700 leading-relaxed">
              <h2>${topic.title}</h2>
              <p>${topic.description}</p>
              <h3>What you'll learn</h3>
              <ul class="list-disc pl-6 my-4">
                <li>Fundamental concepts and definitions</li>
                <li>Practical applications and examples</li>
                <li>Common mistakes to avoid</li>
                <li>Knowledge check questions</li>
              </ul>
            </div>
          </section>

          <!-- Knowledge Check -->
          <section class="card">
            <div class="flex items-center justify-between mb-6">
              <h2 class="card-title">Check Your Understanding</h2>
              <button class="text-sm font-medium text-blue-500 hover:text-blue-600">Retake</button>
            </div>
            <div class="space-y-4">
              <div class="p-4 rounded-lg border border-gray-200 bg-gray-50">
                <p class="text-sm text-gray-900">1. What is the primary purpose of an activation function in a neural network?</p>
                <div class="space-y-2 mt-3">
                  <label class="flex items-center gap-2 p-3 rounded-lg border border-gray-200 hover:bg-blue-50 cursor-pointer">
                    <input type="radio" name="kc_q1" class="form-radio"> To initialize weights randomly
                  </label>
                  <label class="flex items-center gap-2 p-3 rounded-lg border border-gray-200 hover:bg-blue-50 cursor-pointer">
                    <input type="radio" name="kc_q1" class="form-radio"> To introduce non-linearity so the network can learn complex patterns
                  </label>
                  <label class="flex items-center gap-2 p-3 rounded-lg border border-gray-200 hover:bg-blue-50 cursor-pointer">
                    <input type="radio" name="kc_q1" class="form-radio"> To reduce the number of parameters
                  </label>
                </div>
              </div>
              <button class="w-full py-3 rounded-lg bg-blue-400 text-white font-medium hover:bg-blue-500 transition-colors">Check Answer</button>
            </div>
          </section>

          <!-- Practice Assessment -->
          <section class="card">
            <div class="flex items-center justify-between mb-6">
              <h2 class="card-title">Practice Assessment</h2>
              <button class="px-4 py-2 rounded-lg bg-blue-400 text-white text-sm font-medium shadow-sm hover:bg-blue-500 transition-colors" onclick="startQuizFromTopic('${topic.id}')">
                Start Quiz
              </button>
            </div>
            <div class="text-center py-8">
              <i class="fa-solid fa-flask h-12 w-12 text-gray-300 mb-3"></i>
              <p class="text-gray-600">Test your understanding with a topic assessment.</p>
            </div>
          </section>
        </div>

        <!-- Sidebar -->
        <div class="space-y-6">
          <section class="card">
            <h2 class="card-title mb-6">Topic Info</h2>
            <div class="space-y-4">
              <div class="flex justify-between text-sm">
                <span class="text-gray-500">Status</span>
                <span class="text-sm font-medium text-gray-900">${topic.status.replace('_', ' ')}</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-500">Progress</span>
                <span class="text-sm font-medium text-gray-900">${topic.progress}%</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-500">Estimated time</span>
                <span class="text-sm font-medium text-gray-900">${topic.estimatedMinutes} min</span>
              </div>
            </div>
            <div class="pt-4 border-t border-gray-200">
              <button class="w-full py-3 rounded-lg border border-gray-200 bg-white text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors">
                <i class="fa-solid fa-bookmark h-4 w-4 mr-2"></i> Bookmark topic
              </button>
              <button class="w-full py-3 rounded-lg border border-gray-200 bg-white text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors mt-2">
                <i class="fa-solid fa-sticky-note h-4 w-4 mr-2"></i> Add note
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  `;
}

// ========================================
// AI Teacher Page
// ========================================

function renderTeacher() {
  const modes = [
    { id: 'beginner', name: 'Beginner', desc: 'Simple explanations with everyday analogies', icon: 'fa-child' },
    { id: 'professor', name: 'Professor', desc: 'Technical depth with formal terminology', icon: 'fa-chalkboard-teacher' },
    { id: 'socratic', name: 'Socratic', desc: 'Questions and guided reasoning', icon: 'fa-comment-dots' },
    { id: 'exam', name: 'Exam Mode', desc: 'Examination-focused preparation', icon: 'fa-clipboard-list' }
  ];
  
  const activeMode = modes.find(m => m.id === (AppState.activeMode || 'beginner')) || modes[0];
  
  return `
    <div class="flex h-[calc(100vh-80px)] overflow-hidden bg-gray-50">
      <!-- Left: Mode selector -->
      <div class="hidden lg:w-80 flex-col border-r border-gray-200 bg-white p-6">
        <h2 class="text-xl font-serif font-bold text-gray-900 mb-6">AI Teacher</h2>
        
        <div class="space-y-3 mb-8">
          <p class="text-sm font-medium text-gray-900">Teaching Mode</p>
          ${modes.map(m => {
            const isActive = m.id === (AppState.activeMode || 'beginner');
            return `
              <div onclick="setTeachingMode('${m.id}', this)" class="mode-option flex items-start gap-3 p-3 rounded-lg border transition-colors cursor-pointer ${isActive ? 'border-blue-200 bg-blue-50' : 'border-transparent hover:bg-gray-50 text-gray-600'} ${isActive ? '' : 'text-gray-600'}" id="mode-${m.id}">
                <div class="w-2 h-2 rounded-full ${isActive ? 'bg-blue-500' : 'bg-gray-300'} mt-1.5"></div>
                <div>
                  <h4 class="text-sm font-medium text-gray-900">${m.name}</h4>
                  <p class="text-xs text-gray-500">${m.desc}</p>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <div class="space-y-3">
          <p class="text-sm font-medium text-gray-900">Quick Actions</p>
          <div class="space-y-2">
            <button class="w-full flex items-center gap-2 p-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-600 hover:bg-gray-50 transition-colors">
              <i class="fa-solid fa-square h-4 w-4"></i> Explain differently
            </button>
            <button class="w-full flex items-center gap-2 p-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-600 hover:bg-gray-50 transition-colors">
              <i class="fa-solid fa-code h-4 w-4"></i> Give me an example
            </button>
            <button class="w-full flex items-center gap-2 p-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-600 hover:bg-gray-50 transition-colors">
              <i class="fa-solid fa-robot h-4 w-4"></i> Make it simpler
            </button>
            <button class="w-full flex items-center gap-2 p-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-600 hover:bg-gray-50 transition-colors">
              <i class="fa-solid fa-play h-4 w-4"></i> Start knowledge check
            </button>
          </div>
        </div>
      </div>

      <!-- Right: Chat workspace -->
      <div class="flex-1 flex flex-col bg-[#0F172A] text-slate-200">
        <header class="h-16 border-b border-slate-700 bg-[#0F172A]/80 backdrop-blur flex items-center justify-between px-6 z-10">
          <div class="flex items-center gap-3">
            <div class="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center">
              <i class="fa-solid fa-robot h-5 w-5 text-white"></i>
            </div>
            <div>
              <p class="text-sm font-medium text-slate-100" id="modeName">${activeMode.name} Mode</p>
              <p class="text-xs text-slate-400">ROWIEE AI Teacher</p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <button class="p-2 text-slate-400 hover:text-white transition-colors">
              <i class="fa-solid fa-bars h-5 w-5"></i>
            </button>
          </div>
        </header>

        <div class="flex-1 overflow-y-auto p-6 space-y-6">
          <div id="chatMessages" class="space-y-4">
            <div class="flex flex-col items-center justify-center h-64 text-slate-400">
              <i class="fa-solid fa-robot h-12 w-12 mb-3 opacity-50"></i>
              <p class="text-sm">Start a conversation with your AI teacher</p>
              <p class="text-xs text-slate-500 mt-2">Ask about any topic you're studying</p>
            </div>
          </div>
        </div>

        <form id="chatForm" class="p-6 border-t border-slate-700 bg-[#0F172A]">
          <div class="flex gap-3">
            <div class="flex-1 relative">
              <input type="text" id="chatInput" placeholder="Ask your teacher anything..." 
                class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-slate-100 focus:ring-2 focus:ring-blue-400 focus:border-transparent outline-none disabled:opacity-50">
              <div class="absolute right-3 top-3 text-slate-500">
                <i class="fa-solid fa-robot h-4 w-4"></i>
              </div>
            </div>
            <button type="submit" id="sendBtn" class="bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2">
              <i class="fa-solid fa-paper-plane h-4 w-4"></i> Send
            </button>
          </div>
          <p class="text-xs text-slate-500 mt-2 text-center">
            Connected to ROWIEE backend AI Teacher API.
          </p>
        </form>
      </div>
    </div>

    <script>
      // Chat functionality
      const chatForm = document.getElementById('chatForm');
      const chatInput = document.getElementById('chatInput');
      const chatMessages = document.getElementById('chatMessages');
      const sendBtn = document.getElementById('sendBtn');
      
      let sessionId = null;
      let topicId = ${AppState.activeTopic ? "'" + AppState.activeTopic.id + "'" : 'null'};
      
      // Initialize with welcome message
      if (chatMessages.children.length === 1) {
        addAIMessage('Hello! I\'m your ROWIEE AI teacher. I can help you understand concepts, answer questions, and guide your learning. What would you like to explore today?');
      }
      
      chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const message = chatInput.value.trim();
        if (!message) return;
        
        addUserMessage(message);
        chatInput.value = '';
        setSending(true);
        
        try {
          const response = await fetch('http://10.42.42.1:8000/api/v1/learning/chat', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': 'Bearer ' + localStorage.getItem('rowiee_token')
            },
            body: JSON.stringify({ message, topic_id: topicId, session_id: sessionId })
          });
          
          if (response.ok) {
            const data = await response.json();
            sessionId = data.session_id;
            addAIMessage(data.reply);
          } else {
            addAIMessage('I\'m having trouble connecting to the backend. Please make sure the server is running.');
          }
        } catch (error) {
          addAIMessage('Connection error. Please check your network connection.');
        } finally {
          setSending(false);
        }
      });
      
      function addUserMessage(text) {
        const div = document.createElement('div');
        div.className = 'flex gap-4 max-w-[80%] ml-auto flex-row-reverse';
        div.innerHTML = '<div class="p-4 rounded-xl rounded-tr-none max-w-xs break-words bg-blue-500 text-white">' + text + '</div>';
        chatMessages.appendChild(div);
        chatMessages.scrollTop = chatMessages.scrollHeight;
      }
      
      function addAIMessage(text) {
        const div = document.createElement('div');
        div.className = 'flex gap-4 max-w-[80%] ml-0';
        div.innerHTML = '<div class="p-4 rounded-xl rounded-tl-none max-w-xs break-words bg-slate-800 text-slate-200 border border-slate-700">' + text + '</div>';
        chatMessages.appendChild(div);
        chatMessages.scrollTop = chatMessages.scrollHeight;
      }
      
      function setSending(sending) {
        AppState.isChatSending = sending;
        sendBtn.disabled = sending;
        chatInput.disabled = sending;
      }
      
      function openTeacherWithTopic(topicId) {
        AppState.activeTopic = { id: topicId };
        navigate('teacher', null);
      }
    </script>
  `;
}

function setTeachingMode(mode, element) {
  AppState.activeMode = mode;
  
  document.querySelectorAll('.mode-option').forEach(item => {
    item.classList.remove('border-blue-200', 'bg-blue-50');
    item.classList.add('border-transparent', 'hover:bg-gray-50', 'text-gray-600');
    item.querySelector('.w-2').classList.remove('bg-blue-500');
    item.querySelector('.w-2').classList.add('bg-gray-300');
  });
  
  element.classList.remove('border-transparent', 'hover:bg-gray-50', 'text-gray-600');
  element.classList.add('border-blue-200', 'bg-blue-50');
  element.querySelector('.w-2').classList.remove('bg-gray-300');
  element.querySelector('.w-2').classList.add('bg-blue-500');
  
  document.getElementById('modeName').textContent = mode.charAt(0).toUpperCase() + mode.slice(1) + ' Mode';
}

// ========================================
// Study Planner Page
// ========================================

async function renderPlanner() {
  let learner = JSON.parse(localStorage.getItem('rowiee_learner') || '{}') || MOCK_DATA.learner;
  let planItems = JSON.parse(localStorage.getItem('rowiee_plan_items') || '[]') || MOCK_DATA.planItems;
  let revisions = JSON.parse(localStorage.getItem('rowiee_revisions') || '[]') || MOCK_DATA.revisions;
  
  // Try to get from backend
  try {
    const dashboard = await apiJson('GET', '/analytics/dashboard');
    if (dashboard.plan) {
      planItems = dashboard.plan;
    }
    if (dashboard.revisions) {
      revisions = dashboard.revisions;
    }
  } catch (e) {
    console.log('Dashboard API failed for planner:', e.message);
  }
  
  return `
    <div class="space-y-8">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-serif font-bold text-gray-900">Study Planner</h1>
          <p class="text-gray-600 mt-1">Your personalized daily learning schedule</p>
        </div>
        <button class="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-400 text-white text-sm font-medium shadow-sm hover:bg-blue-500 transition-colors" onclick="addPlanItem()">
          <i class="fa-solid fa-plus h-4 w-4"></i> Add Task
        </button>
      </div>

      <!-- Daily Schedule -->
      <section class="card">
        <div class="flex items-center justify-between mb-6">
          <h2 class="card-title">Daily Schedule</h2>
          <button class="text-sm font-medium text-blue-500 hover:text-blue-600">Edit</button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="p-4 rounded-lg border border-gray-200 bg-white text-center">
            <div class="w-8 h-8 rounded-lg text-gray-600 bg-gray-50 flex items-center justify-center mx-auto mb-3">
              <i class="fa-solid fa-clock h-5 w-5"></i>
            </div>
            <p class="text-lg font-serif font-bold text-gray-900">${learner.dailyGoalMinutes || 120} min</p>
            <p class="text-xs text-gray-500 mt-1">Total Study Time</p>
          </div>
          <div class="p-4 rounded-lg border border-gray-200 bg-white text-center">
            <div class="w-8 h-8 rounded-lg text-blue-600 bg-blue-50 flex items-center justify-center mx-auto mb-3">
              <i class="fa-solid fa-play h-5 w-5"></i>
            </div>
            <p class="text-lg font-serif font-bold text-gray-900">90 min</p>
            <p class="text-xs text-gray-500 mt-1">Learning</p>
          </div>
          <div class="p-4 rounded-lg border border-gray-200 bg-white text-center">
            <div class="w-8 h-8 rounded-lg text-green-600 bg-green-50 flex items-center justify-center mx-auto mb-3">
              <i class="fa-solid fa-check-circle h-5 w-5"></i>
            </div>
            <p class="text-lg font-serif font-bold text-gray-900">30 min</p>
            <p class="text-xs text-gray-500 mt-1">Assessment & Revision</p>
          </div>
        </div>
      </section>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div class="lg:col-span-2 space-y-6">
          <!-- Today's Plan -->
          <section class="card">
            <div class="flex items-center justify-between mb-6">
              <h2 class="card-title">Today's Plan</h2>
              <span class="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded">On track</span>
            </div>
            <div class="space-y-4">
              ${planItems.map(item => `
                <div class="flex items-center gap-4 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer">
                  <div class="w-16">
                    <p class="text-xs font-medium text-gray-900">${item.time}</p>
                    <p class="text-xs text-gray-400">${item.duration}</p>
                  </div>
                  <div class="flex-1">
                    <p class="text-sm font-medium text-gray-900">${item.title}</p>
                    <p class="text-xs text-gray-500">${item.reason}</p>
                  </div>
                  <span class="text-xs font-bold text-blue-500 bg-blue-50 px-2 py-0.5 rounded">${item.action}</span>
                </div>
              `).join('')}
            </div>
          </section>

          <!-- Weekly Schedule -->
          <section class="card">
            <h2 class="card-title mb-6">Weekly Schedule</h2>
            <div class="overflow-x-auto">
              <table class="data-table">
                <thead>
                  <tr class="border-b border-gray-200">
                    <th class="pb-3 text-left text-sm font-medium text-gray-600">Day</th>
                    <th class="pb-3 text-left text-sm font-medium text-gray-600">Focus</th>
                    <th class="pb-3 text-left text-sm font-medium text-gray-600">Time</th>
                    <th class="pb-3 text-left text-sm font-medium text-gray-600">Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr class="border-b border-gray-200 hover:bg-gray-50 transition-colors">
                    <td class="py-3 text-sm font-medium text-gray-900">Today</td>
                    <td class="py-3 text-sm text-gray-600">Neural Networks</td>
                    <td class="py-3 text-sm text-gray-600">2h 15m</td>
                    <td class="py-3 text-sm font-medium text-blue-600">In progress</td>
                  </tr>
                  <tr class="border-b border-gray-200 hover:bg-gray-50 transition-colors">
                    <td class="py-3 text-sm font-medium text-gray-900">Tomorrow</td>
                    <td class="py-3 text-sm text-gray-600">Algebra Practice</td>
                    <td class="py-3 text-sm text-gray-600">2h 00m</td>
                    <td class="py-3 text-sm font-medium text-gray-600">Planned</td>
                  </tr>
                  <tr class="border-b border-gray-200 hover:bg-gray-50 transition-colors">
                    <td class="py-3 text-sm font-medium text-gray-900">Wed</td>
                    <td class="py-3 text-sm text-gray-600">Logic & Reasoning</td>
                    <td class="py-3 text-sm text-gray-600">1h 45m</td>
                    <td class="py-3 text-sm font-medium text-gray-600">Planned</td>
                  </tr>
                  <tr class="border-b border-gray-200 hover:bg-gray-50 transition-colors">
                    <td class="py-3 text-sm font-medium text-gray-900">Thu</td>
                    <td class="py-3 text-sm text-gray-600">Revision Session</td>
                    <td class="py-3 text-sm text-gray-600">1h 30m</td>
                    <td class="py-3 text-sm font-medium text-violet-600">Scheduled</td>
                  </tr>
                  <tr class="border-b border-gray-200 hover:bg-gray-50 transition-colors">
                    <td class="py-3 text-sm font-medium text-gray-900">Fri</td>
                    <td class="py-3 text-sm text-gray-600">Weekly Challenge</td>
                    <td class="py-3 text-sm text-gray-600">1h 00m</td>
                    <td class="py-3 text-sm font-medium text-orange-600">Upcoming</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <!-- Sidebar -->
        <div class="space-y-6">
          <section class="card">
            <h2 class="card-title mb-6">Study Streak</h2>
            <div class="flex flex-col items-center text-center">
              <span class="text-4xl font-serif font-bold text-gray-900">${learner.studyStreak || 5} days</span>
              <p class="text-sm text-gray-500 mt-1">Current streak</p>
              <p class="text-xs text-gray-400 mt-1">Longest: ${learner.longestStreak || 12} days</p>
            </div>
          </section>

          <section class="card">
            <h2 class="card-title mb-6">Upcoming Revisions</h2>
            <div class="space-y-3">
              ${revisions.filter(r => !r.completed).map(rev => `
                <div class="flex items-center justify-between p-2 rounded-lg border border-transparent hover:border-gray-200 transition-colors">
                  <p class="text-sm text-gray-900">${rev.topicTitle || rev.title}</p>
                  <p class="text-xs text-gray-500">${new Date(rev.dueAt).toLocaleDateString()}</p>
                </div>
              `).join('')}
              ${revisions.filter(r => !r.completed).length === 0 ? '<p class="text-sm text-gray-500 text-center">No revisions due.</p>' : ''}
            </div>
          </section>
        </div>
      </div>
    </div>
  `;
}

function addPlanItem() {
  const topic = prompt('Enter topic name for your study plan:');
  if (!topic) return;
  
  const planItems = JSON.parse(localStorage.getItem('rowiee_plan_items') || '[]');
  const newItem = {
    id: 'plan_' + Date.now(),
    topicId: 'new_' + Date.now(),
    title: topic,
    action: 'Learn',
    reason: 'Newly added',
    time: 'Flexible',
    duration: '30 min'
  };
  planItems.push(newItem);
  localStorage.setItem('rowiee_plan_items', JSON.stringify(planItems));
  renderPage('planner');
}

// ========================================
// Practice & Tests Page
// ========================================

async function renderPractice() {
  let assessments = JSON.parse(localStorage.getItem('rowiee_attempts') || '[]') || MOCK_DATA.attempts;
  
  return `
    <div class="space-y-8">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-serif font-bold text-gray-900">Practice & Tests</h1>
          <p class="text-gray-600 mt-1">Evaluate your understanding and track progress</p>
        </div>
        <button class="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-400 text-white text-sm font-medium shadow-sm hover:bg-blue-500 transition-colors" onclick="startQuiz('assess_001')">
          <i class="fa-solid fa-play h-4 w-4"></i> New Practice
        </button>
      </div>

      <!-- Assessment categories -->
      <section class="card">
        <h2 class="card-title mb-6">Choose Assessment Type</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="p-5 rounded-xl border border-gray-200 bg-white hover:shadow-md transition-colors cursor-pointer" onclick="startQuiz('assess_001')">
            <div class="w-10 h-10 rounded-lg text-blue-600 bg-blue-50 flex items-center justify-center mb-4">
              <i class="fa-solid fa-play h-5 w-5"></i>
            </div>
            <h3 class="text-lg font-serif font-bold text-gray-900 mb-2">Quick Practice</h3>
            <p class="text-sm text-gray-600 mb-4 line-clamp-2">5-10 questions on a single topic</p>
            <p class="text-xs font-medium text-gray-900">10 min</p>
          </div>
          <div class="p-5 rounded-xl border border-gray-200 bg-white hover:shadow-md transition-colors cursor-pointer">
            <div class="w-10 h-10 rounded-lg text-violet-600 bg-violet-50 flex items-center justify-center mb-4">
              <i class="fa-solid fa-flask h-5 w-5"></i>
            </div>
            <h3 class="text-lg font-serif font-bold text-gray-900 mb-2">Topic Test</h3>
            <p class="text-sm text-gray-600 mb-4 line-clamp-2">Comprehensive topic assessment</p>
            <p class="text-xs font-medium text-gray-900">20 min</p>
          </div>
          <div class="p-5 rounded-xl border border-gray-200 bg-white hover:shadow-md transition-colors cursor-pointer">
            <div class="w-10 h-10 rounded-lg text-orange-600 bg-orange-50 flex items-center justify-center mb-4">
              <i class="fa-solid fa-clock h-5 w-5"></i>
            </div>
            <h3 class="text-lg font-serif font-bold text-gray-900 mb-2">Mock Exam</h3>
            <p class="text-sm text-gray-600 mb-4 line-clamp-2">Full-length timed examination</p>
            <p class="text-xs font-medium text-gray-900">60 min</p>
          </div>
          <div class="p-5 rounded-xl border border-gray-200 bg-white hover:shadow-md transition-colors cursor-pointer" onclick="navigate('mistakes', this)">
            <div class="w-10 h-10 rounded-lg text-green-600 bg-green-50 flex items-center justify-center mb-4">
              <i class="fa-solid fa-list h-5 w-5"></i>
            </div>
            <h3 class="text-lg font-serif font-bold text-gray-900 mb-2">Mistake Notebook</h3>
            <p class="text-sm text-gray-600 mb-4 line-clamp-2">Review your incorrect answers</p>
            <p class="text-xs font-medium text-gray-900">Self-paced</p>
          </div>
        </div>
      </section>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div class="lg:col-span-2 space-y-6">
          <!-- Recent Results -->
          <section class="card">
            <div class="flex items-center justify-between mb-6">
              <h2 class="card-title">Recent Results</h2>
              <button class="text-sm font-medium text-blue-500 hover:text-blue-600">View all</button>
            </div>
            <div class="space-y-4">
              ${assessments.map(attempt => {
                const topics = JSON.parse(localStorage.getItem('rowiee_topics') || '[]') || MOCK_DATA.topics;
                const topic = topics.find(t => t.id === attempt.topicId);
                const pct = attempt.maxScore > 0 ? Math.round((attempt.totalScore / attempt.maxScore) * 100) : 0;
                return `
                <div class="flex items-center gap-4 p-3 rounded-lg border border-transparent hover:bg-gray-50 transition-colors">
                  <div class="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center text-green-600">
                    <i class="fa-solid fa-award h-4 w-4"></i>
                  </div>
                  <div class="flex-1">
                    <p class="text-sm text-gray-900">${topic ? topic.title : 'Assessment'}</p>
                    <p class="text-xs text-gray-500">${new Date(attempt.completedAt).toLocaleDateString()}</p>
                  </div>
                  <div class="flex items-center gap-2">
                    <span class="text-xs font-medium text-gray-600">${pct >= 60 ? 'Passed' : 'Needs improvement'}</span>
                    <span class="text-sm font-bold text-gray-900">${pct}%</span>
                  </div>
                </div>
                `;
              }).join('')}
            </div>
          </section>

          <!-- Weak topics -->
          <section class="card">
            <div class="flex items-center justify-between mb-6">
              <h2 class="card-title">Mistake Notebook</h2>
              <p class="text-sm text-gray-500">Topics that need your attention</p>
            </div>
            <div class="space-y-3">
              ${(JSON.parse(localStorage.getItem('rowiee_mistakes') || '[]') || MOCK_DATA.mistakes).map(mistake => {
                const topics = JSON.parse(localStorage.getItem('rowiee_topics') || '[]') || MOCK_DATA.topics;
                const topic = topics.find(t => t.id === mistake.topicId);
                return `
                <div class="flex items-center justify-between p-2 rounded-lg border border-transparent hover:border-gray-200 transition-colors">
                  <div>
                    <p class="text-sm text-gray-900">${topic ? topic.title : 'Unknown topic'}</p>
                    <p class="text-xs text-gray-500">${new Date(mistake.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div class="flex items-center gap-2">
                    <button class="text-xs text-blue-500 hover:text-blue-600" onclick="startLesson('${mistake.topicId}')">Review</button>
                  </div>
                </div>
                `;
              }).join('')}
            </div>
          </section>
        </div>

        <!-- Sidebar -->
        <div class="space-y-6">
          <section class="card">
            <h2 class="card-title mb-6">Assessment Stats</h2>
            <div class="space-y-4">
              <div class="flex justify-between text-sm">
                <span class="text-gray-500">Tests Taken</span>
                <span class="font-medium text-gray-900">${assessments.length}</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-500">Average Score</span>
                <span class="font-medium text-gray-900">76%</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-500">Best Score</span>
                <span class="font-medium text-gray-900">94%</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-500">Improvement</span>
                <span class="font-medium text-gray-900 text-green-600">+12%</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  `;
}

function startQuiz(assessmentId) {
  const assessments = JSON.parse(localStorage.getItem('rowiee_assessments') || '[]') || MOCK_DATA.assessments;
  const assessment = assessments.find(a => a.id === assessmentId);
  if (!assessment) return;
  
  AppState.activeAssessment = assessment;
  AppState.quizAnswers = {};
  AppState.quizCurrentQuestion = 0;
  AppState.quizScore = 0;
  AppState.quizStarted = true;
  AppState.quizCompleted = false;
  
  renderQuiz();
}

function startQuizFromTopic(topicId) {
  // Generate assessment for topic via backend
  fetch('http://10.42.42.1:8000/api/v1/assessments/generate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + localStorage.getItem('rowiee_token')
    },
    body: JSON.stringify({ topic_id: topicId, level: 'concept', count: 5, time_limit_minutes: 10 })
  })
  .then(response => response.json())
  .then(assessment => {
    AppState.activeAssessment = assessment;
    AppState.quizAnswers = {};
    AppState.quizCurrentQuestion = 0;
    AppState.quizScore = 0;
    AppState.quizStarted = true;
    AppState.quizCompleted = false;
    renderQuiz();
  })
  .catch(error => {
    console.error('Failed to generate assessment:', error);
    alert('Failed to generate assessment. Please try again.');
  });
}

function renderQuiz() {
  const main = document.getElementById('mainContent');
  const assessment = AppState.activeAssessment;
  const currentQ = assessment.questions[AppState.quizCurrentQuestion];
  const progress = ((AppState.quizCurrentQuestion + 1) / assessment.questions.length) * 100;
  
  if (AppState.quizCompleted) {
    main.innerHTML = renderQuizResults();
    return;
  }
  
  main.innerHTML = `
    <div class="max-w-2xl mx-auto space-y-6">
      <div class="flex items-center justify-between">
        <button onclick="renderPractice()" class="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <i class="fa-solid fa-arrow-left text-gray-500"></i>
        </button>
        <h1 class="text-2xl font-serif font-bold text-gray-900">${assessment.title}</h1>
      </div>
      
      <div class="w-full bg-gray-100 rounded-full h-2 mb-4">
        <div class="bg-blue-400 h-2 rounded-full transition-all duration-300" style="width: ${progress}%"></div>
      </div>
      <p class="text-xs text-gray-500 text-right">Question ${AppState.quizCurrentQuestion + 1} of ${assessment.questions.length}</p>
      
      <div class="card">
        <div class="question-text">${currentQ.prompt}</div>
        <div class="options-list">
          ${currentQ.options.map((opt, i) => `
            <label class="option-btn" onclick="selectAnswer('${currentQ.id}', '${opt}', this)">
              <input type="radio" name="q_${currentQ.id}" class="form-radio hidden" ${AppState.quizAnswers[currentQ.id] === opt ? 'checked' : ''}>
              ${opt}
            </label>
          `).join('')}
        </div>
      </div>
      
      <div class="flex justify-between">
        ${AppState.quizCurrentQuestion > 0 ? `
          <button onclick="prevQuestion()" class="px-4 py-2 rounded-lg border border-gray-200 bg-white text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors">Previous</button>
        ` : ''}
        ${AppState.quizCurrentQuestion < assessment.questions.length - 1 ? `
          <button onclick="nextQuestion()" class="px-4 py-2 rounded-lg bg-blue-400 text-white font-medium shadow-sm hover:bg-blue-500 transition-colors">Next</button>
        ` : `
          <button onclick="submitQuiz()" class="px-4 py-2 rounded-lg bg-green-600 text-white font-medium shadow-sm hover:bg-green-700 transition-colors">Submit Assessment</button>
        `}
      </div>
    </div>
  `;
}

function selectAnswer(questionId, answer, element) {
  AppState.quizAnswers[questionId] = answer;
  
  document.querySelectorAll(`input[name="q_${questionId}"]`).forEach(input => {
    input.checked = false;
    input.parentElement.classList.remove('selected', 'bg-blue-50', 'text-white', 'border-blue-200');
    input.parentElement.classList.add('border-gray-200', 'text-gray-900');
  });
  
  element.classList.add('selected', 'bg-blue-50', 'text-white', 'border-blue-200');
  element.classList.remove('border-gray-200', 'text-gray-900');
  element.querySelector('input').checked = true;
}

function nextQuestion() {
  AppState.quizCurrentQuestion++;
  renderQuiz();
}

function prevQuestion() {
  AppState.quizCurrentQuestion--;
  renderQuiz();
}

function submitQuiz() {
  const assessment = AppState.activeAssessment;
  let score = 0;
  
  assessment.questions.forEach(q => {
    if (AppState.quizAnswers[q.id] === q.correctAnswer) score++;
  });
  
  AppState.quizScore = Math.round((score / assessment.questions.length) * 100);
  AppState.quizCompleted = true;
  
  // Save attempt to backend
  const answers = assessment.questions.map(q => ({
    question_id: q.id,
    response: AppState.quizAnswers[q.id] || '',
    time_seconds: 0
  }));
  
  fetch('http://10.42.42.1:8000/api/v1/assessments/' + assessment.id + '/attempts', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + localStorage.getItem('rowiee_token')
    },
    body: JSON.stringify({ answers })
  })
  .then(response => response.json())
  .then(result => {
    console.log('Assessment submitted:', result);
    // Update local storage
    const attempts = JSON.parse(localStorage.getItem('rowiee_attempts') || '[]');
    attempts.push({
      id: result.id,
      assessmentId: assessment.id,
      topicId: assessment.topicId,
      totalScore: result.total_score,
      maxScore: result.max_score,
      status: result.status,
      completedAt: new Date().toISOString()
    });
    localStorage.setItem('rowiee_attempts', JSON.stringify(attempts));
    
    // Update mastery
    if (result.weak_topics) {
      const mastery = JSON.parse(localStorage.getItem('rowiee_mastery') || '[]');
      result.weak_topics.forEach(wt => {
        const m = mastery.find(x => x.topicId === wt);
        if (m) {
          m.needsRevision = true;
        }
      });
      localStorage.setItem('rowiee_mastery', JSON.stringify(mastery));
    }
  })
  .catch(error => {
    console.error('Failed to submit assessment:', error);
  });
  
  renderQuiz();
}

function renderQuizResults() {
  const assessment = AppState.activeAssessment;
  const percentage = AppState.quizScore;
  
  return `
    <div class="max-w-2xl mx-auto space-y-6">
      <div class="text-center">
        <div class="w-24 h-24 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
          <span class="text-4xl font-bold text-green-600">${percentage}%</span>
        </div>
        <h2 class="text-2xl font-serif font-bold text-gray-900">${percentage >= 70 ? 'Great job!' : 'Keep practicing!'}</h2>
        <p class="text-gray-600">You scored ${AppState.quizScore} out of ${assessment.questions.length}</p>
      </div>
      
      <div class="card">
        <h3 class="text-lg font-serif font-bold text-gray-900 mb-4">Review Your Answers</h3>
        <div class="space-y-4">
          ${assessment.questions.map(q => {
            const userAnswer = AppState.quizAnswers[q.id] || 'Not answered';
            const isCorrect = userAnswer === q.correctAnswer;
            return `
            <div class="p-3 rounded-lg border border-transparent ${isCorrect ? 'bg-green-50' : 'bg-orange-50'}">
              <p class="text-sm text-gray-900">${q.prompt}</p>
              <p class="text-xs ${isCorrect ? 'text-green-600' : 'text-orange-600'} mt-1">
                ${isCorrect ? '✓ Correct' : '✗ Incorrect'}
                ${!isCorrect ? ` Correct answer: ${q.correctAnswer}` : ''}
              </p>
              <p class="text-xs text-gray-500 mt-1">${q.explanation}</p>
            </div>
            `;
          }).join('')}
        </div>
      </div>
      
      <div class="flex gap-3">
        <button onclick="renderPractice()" class="flex-1 py-3 rounded-lg border border-gray-200 bg-white text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors">
          Back to Practice
        </button>
        <button onclick="startQuiz('${assessment.id}')" class="flex-1 py-3 rounded-lg bg-blue-400 text-white font-medium shadow-sm hover:bg-blue-500 transition-colors">
          Retake Quiz
        </button>
      </div>
    </div>
  `;
}

// ========================================
// Mistake Notebook Page
// ========================================

async function renderMistakes() {
  let mistakes = JSON.parse(localStorage.getItem('rowiee_mistakes') || '[]') || MOCK_DATA.mistakes;
  const topics = JSON.parse(localStorage.getItem('rowiee_topics') || '[]') || MOCK_DATA.topics;
  
  return `
    <div class="space-y-8">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-serif font-bold text-gray-900">Mistake Notebook</h1>
          <p class="text-gray-600 mt-1">Review your incorrect answers and improve</p>
        </div>
      </div>

      <div class="space-y-4">
        ${mistakes.map(mistake => {
          const topic = topics.find(t => t.id === mistake.topicId);
          return `
          <div class="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-colors">
            <div class="flex items-center justify-between mb-3">
              <h3 class="text-lg font-serif font-bold text-gray-900">${topic ? topic.title : 'Unknown Topic'}</h3>
              <span class="text-xs font-medium px-2 py-1 rounded ${mistake.revised ? 'bg-green-50 text-green-600' : 'bg-orange-50 text-orange-600'}">
                ${mistake.revised ? 'Revised' : 'Pending'}
              </span>
            </div>
            <p class="text-sm text-gray-600 mb-3">${mistake.description}</p>
            <div class="flex items-center gap-2">
              <span class="text-xs text-gray-500">${new Date(mistake.createdAt).toLocaleDateString()}</span>
              ${!mistake.revised ? `
                <button onclick="markRevised('${mistake.id}')" class="text-xs text-blue-500 hover:text-blue-600 font-medium">Mark as revised</button>
              ` : ''}
              <button onclick="startLesson('${mistake.topicId}')" class="text-xs text-gray-500 hover:text-gray-700 font-medium ml-4">Review lesson</button>
            </div>
          </div>
          `;
        }).join('')}
      </div>
      
      ${mistakes.length === 0 ? `
        <div class="empty-state">
          <i class="fa-solid fa-check-circle"></i>
          <h3>No mistakes recorded</h3>
          <p class="text-gray-500">Great job! You haven't made any mistakes yet.</p>
        </div>
      ` : ''}
    </div>
  `;
}

function markRevised(mistakeId) {
  const mistakes = JSON.parse(localStorage.getItem('rowiee_mistakes') || []);
  const m = mistakes.find(x => x.id === mistakeId);
  if (m) {
    m.revised = true;
    localStorage.setItem('rowiee_mistakes', JSON.stringify(mistakes));
    renderPage('mistakes');
  }
}

// ========================================
// Challenges Page
// ========================================

async function renderChallenges() {
  let challenges = JSON.parse(localStorage.getItem('rowiee_challenges') || '[]') || MOCK_DATA.challenges;
  
  try {
    const backendChallenges = await apiJson('GET', '/challenges');
    if (backendChallenges && backendChallenges.length > 0) {
      challenges = backendChallenges.map(c => ({
        id: c.id,
        title: c.title,
        description: c.description,
        domainId: 'philosophy',
        difficulty: c.difficulty,
        objectives: c.objectives,
        estimatedMinutes: c.estimated_minutes,
        deadline: c.deadline,
        status: c.status,
        tasks: c.tasks
      }));
    }
  } catch (e) {
    console.log('Challenges API failed, using local data:', e.message);
  }
  
  return `
    <div class="space-y-8">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-serif font-bold text-gray-900">Challenge of the Week</h1>
          <p class="text-gray-600 mt-1">Test your knowledge with weekly challenges</p>
        </div>
        <button class="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-400 text-white text-sm font-medium shadow-sm hover:bg-blue-500 transition-colors" onclick="acceptChallenge('challenge_001')">
          <i class="fa-solid fa-trophy h-4 w-4"></i> New Challenge
        </button>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div class="lg:col-span-2 space-y-6">
          <!-- Active Challenge -->
          <section class="challenge-card">
            <div class="flex items-center justify-between mb-6">
              <div>
                <span class="text-blue-100 text-xs font-bold tracking-wider uppercase">Active Challenge</span>
                <h2 class="text-2xl font-serif font-bold mt-1">Analyze a Philosophical Argument</h2>
              </div>
              <div class="flex items-center gap-2">
                <span class="bg-blue-700 px-3 py-1 rounded-full text-xs font-medium">Logic &middot; 45 min</span>
                <span class="bg-white/20 px-3 py-1 rounded-full text-xs font-medium">Deadline: Dec 20</span>
              </div>
            </div>
            <p class="text-blue-100/90 mb-6 line-clamp-2">
              Read the provided ethical dilemma and construct a well-reasoned argument. Consider multiple viewpoints, identify assumptions, and defend your position with logical reasoning.
            </p>
            <div class="space-y-4">
              <h3 class="text-sm font-semibold text-blue-100 mb-3">Objectives</h3>
              <ul class="space-y-2 text-blue-100/90">
                <li class="flex items-start gap-2">
                  <i class="fa-solid fa-circle-check h-4 w-4 mt-0.5 flex-shrink-0 text-green-400"></i>
                  <span>Identify logical fallacies in arguments</span>
                </li>
                <li class="flex items-start gap-2">
                  <i class="fa-solid fa-circle-check h-4 w-4 mt-0.5 flex-shrink-0 text-green-400"></i>
                  <span>Construct valid deductive reasoning</span>
                </li>
                <li class="flex items-start gap-2">
                  <i class="fa-solid fa-circle-check h-4 w-4 mt-0.5 flex-shrink-0 text-green-400"></i>
                  <span>Address counter-arguments effectively</span>
                </li>
              </ul>
            </div>
            <div class="mt-6">
              <h4 class="text-sm font-medium text-blue-100 mb-2">Tasks</h4>
              <div class="space-y-2">
                <div class="flex items-center gap-3 p-3 rounded-lg border border-white/20 bg-white/10">
                  <div class="w-8 h-8 rounded-full bg-white/30 flex items-center justify-center text-white flex-shrink-0">
                    <i class="fa-solid fa-check h-4 w-4"></i>
                  </div>
                  <p class="text-sm text-blue-100">Read the ethical dilemma case study</p>
                </div>
                <div class="flex items-center gap-3 p-3 rounded-lg border border-white/20 bg-white/10">
                  <div class="w-8 h-8 rounded-full bg-white/30 flex items-center justify-center text-white flex-shrink-0">
                    <i class="fa-solid fa-check h-4 w-4"></i>
                  </div>
                  <p class="text-sm text-blue-100">Identify all logical fallacies</p>
                </div>
                <div class="flex items-center gap-3 p-3 rounded-lg border border-white/20 bg-white/10">
                  <div class="w-8 h-8 rounded-full bg-white/30 flex items-center justify-center text-white flex-shrink-0">
                    <span class="text-xs font-bold">3</span>
                  </div>
                  <p class="text-sm text-blue-100">Write your argument (500 words)</p>
                </div>
              </div>
            </div>
            <button class="w-full py-3 rounded-lg bg-white text-blue-600 font-medium hover:bg-blue-50 transition-colors mt-4">
              Submit Challenge
            </button>
          </section>

          <!-- Challenge Tasks Detail -->
          <section class="card">
            <h2 class="card-title mb-6">All Tasks</h2>
            <div class="space-y-3">
              ${challenges[0]?.tasks.map((task, i) => `
                <div class="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                  <div class="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${task.is_complete ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-500'}"}>
                    ${task.is_complete ? '<i class="fa-solid fa-check h-4 w-4"></i>' : `<span class="text-xs font-bold">${i + 1}</span>`}
                  </div>
                  <p class="${task.is_complete ? 'text-gray-500 line-through' : 'text-gray-900'} text-sm">${task.title}</p>
                </div>
              `).join('')}
            </div>
          </section>
        </div>

        <!-- Sidebar -->
        <div class="space-y-6">
          <section class="card">
            <h2 class="card-title mb-6">Challenge History</h2>
            <div class="space-y-3">
              <div class="flex items-center justify-between p-2 rounded-lg border border-transparent hover:bg-gray-50 transition-colors">
                <div>
                  <p class="text-sm text-gray-900">Logic & Reasoning Challenge</p>
                  <p class="text-xs text-gray-500">Dec 10</p>
                </div>
                <div class="text-right">
                  <p class="text-sm font-bold text-gray-900">85%</p>
                  <p class="text-xs text-gray-400">Completed</p>
                </div>
              </div>
              <div class="flex items-center justify-between p-2 rounded-lg border border-transparent hover:bg-gray-50 transition-colors">
                <div>
                  <p class="text-sm text-gray-900">AI Ethics Challenge</p>
                  <p class="text-xs text-gray-500">Dec 3</p>
                </div>
                <div class="text-right">
                  <p class="text-sm font-bold text-gray-900">72%</p>
                  <p class="text-xs text-gray-400">Completed</p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  `;
}

function acceptChallenge(id) {
  const challenges = JSON.parse(localStorage.getItem('rowiee_challenges') || []);
  const c = challenges.find(x => x.id === id);
  if (c) {
    c.status = 'accepted';
    localStorage.setItem('rowiee_challenges', JSON.stringify(challenges));
    renderPage('challenges');
  }
}

// ========================================
// Progress Page
// ========================================

async function renderProgress() {
  let mastery = JSON.parse(localStorage.getItem('rowiee_mastery') || '[]') || MOCK_DATA.mastery;
  let learner = JSON.parse(localStorage.getItem('rowiee_learner') || '{}') || MOCK_DATA.learner;
  
  try {
    const dashboard = await apiJson('GET', '/analytics/dashboard');
    if (dashboard.mastery) {
      mastery = dashboard.mastery;
    }
    if (dashboard.subject_progress) {
      // Could use this for more detailed stats
    }
  } catch (e) {
    console.log('Progress API failed:', e.message);
  }
  
  const avgScore = mastery.length > 0 ? Math.round(mastery.reduce((sum, m) => sum + m.score, 0) / mastery.length) : 0;
  const mastered = mastery.filter(m => m.score >= 60).length;
  const weak = mastery.filter(m => m.score < 60 && m.score > 0).length;
  
  return `
    <div class="space-y-8">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-serif font-bold text-gray-900">Progress</h1>
          <p class="text-gray-600 mt-1">Track your learning journey</p>
        </div>
      </div>

      <!-- Overview stats -->
      <div class="grid-4">
        <div class="stat-card">
          <div class="stat-icon blue">
            <i class="fa-solid fa-clock"></i>
          </div>
          <div class="stat-content">
            <h3>${learner.totalStudyTimeHours || 0}h</h3>
            <p class="text-blue-600 text-xs font-medium">Total study time</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon green">
            <i class="fa-solid fa-check-circle"></i>
          </div>
          <div class="stat-content">
            <h3>${mastered}</h3>
            <p class="text-green-600 text-xs font-medium">Topics mastered</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon violet">
            <i class="fa-solid fa-chart-line"></i>
          </div>
          <div class="stat-content">
            <h3>${avgScore}%</h3>
            <p class="text-violet-600 text-xs font-medium">Average score</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon orange">
            <i class="fa-solid fa-exclamation-triangle"></i>
          </div>
          <div class="stat-content">
            <h3>${weak}</h3>
            <p class="text-orange-600 text-xs font-medium">Weak topics</p>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <!-- Mastery Chart -->
        <section class="card">
          <h2 class="card-title mb-6">Topic Mastery</h2>
          <div class="space-y-4">
            ${mastery.map(m => `
              <div class="p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                <div class="flex items-center justify-between mb-2">
                  <span class="text-sm text-gray-900">${m.topicTitle}</span>
                  <span class="text-xs font-bold text-gray-900">${m.score}%</span>
                </div>
                <div class="w-full bg-gray-100 rounded-full h-3">
                  <div class="h-3 rounded-full ${m.score >= 60 ? 'bg-green-600' : m.score >= 40 ? 'bg-yellow-500' : 'bg-red-500'}" style="width: ${m.score}%"></div>
                </div>
                ${m.needsRevision ? '<span class="text-xs text-orange-600 mt-1">Needs revision</span>' : ''}
              </div>
            `).join('')}
          </div>
        </section>

        <!-- Strengths & Weaknesses -->
        <section class="card">
          <h2 class="card-title mb-6">Strengths & Weak Areas</h2>
          <div class="grid grid-cols-2 gap-4">
            <div class="p-4 rounded-lg border border-green-200 bg-green-50">
              <h4 class="text-sm font-medium text-green-800 mb-3">Strengths</h4>
              <ul class="space-y-2">
                ${mastery.filter(m => m.score >= 60).map(m => `
                  <li class="text-sm text-gray-700 flex items-center gap-2">
                    <i class="fa-solid fa-check text-green-600"></i> ${m.topicTitle}
                  </li>
                `).join('')}
                ${mastery.filter(m => m.score >= 60).length === 0 ? '<li class="text-sm text-gray-500">No topics mastered yet.</li>' : ''}
              </ul>
            </div>
            <div class="p-4 rounded-lg border border-orange-200 bg-orange-50">
              <h4 class="text-sm font-medium text-orange-800 mb-3">Weak Areas</h4>
              <ul class="space-y-2">
                ${mastery.filter(m => m.score < 60 && m.score > 0).map(m => `
                  <li class="text-sm text-gray-700 flex items-center gap-2">
                    <i class="fa-solid fa-exclamation text-orange-600"></i> ${m.topicTitle}
                  </li>
                `).join('')}
                ${mastery.filter(m => m.score < 60 && m.score > 0).length === 0 ? '<li class="text-sm text-gray-500">No weak areas identified.</li>' : ''}
              </ul>
            </div>
          </div>
        </section>
      </div>
    </div>
  `;
}

// ========================================
// My Space Page
// ========================================

async function renderMySpace() {
  let learner = JSON.parse(localStorage.getItem('rowiee_learner') || '{}') || MOCK_DATA.learner;
  const notes = JSON.parse(localStorage.getItem('rowiee_notes') || '[]') || MOCK_DATA.notes;
  const bookmarks = JSON.parse(localStorage.getItem('rowiee_bookmarks') || '[]') || MOCK_DATA.bookmarks;
  const activities = JSON.parse(localStorage.getItem('rowiee_activities') || '[]') || MOCK_DATA.activities;
  
  return `
    <div class="space-y-8">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-serif font-bold text-gray-900">My Space</h1>
          <p class="text-gray-600 mt-1">Your profile, library, and settings</p>
        </div>
      </div>

      <!-- Profile -->
      <section class="card mb-8">
        <div class="flex items-center gap-6 mb-8">
          <div class="w-16 h-16 rounded-full bg-blue-400 flex items-center justify-center text-white font-bold text-2xl">${learner.name?.charAt(0) || 'L'}</div>
          <div>
            <h2 class="text-xl font-serif font-bold text-gray-900">${learner.name || 'Learner'}</h2>
            <p class="text-gray-500">${learner.email || 'learner@rowiee.local'}</p>
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="p-4 rounded-lg border border-gray-200 bg-gray-50">
            <p class="text-sm font-medium text-gray-900 mb-1">Study Time Goal</p>
            <p class="text-sm text-gray-600">${learner.dailyGoalMinutes || 120} min/day</p>
          </div>
          <div class="p-4 rounded-lg border border-gray-200 bg-gray-50">
            <p class="text-sm font-medium text-gray-900 mb-1">Study Streak</p>
            <p class="text-sm text-gray-600">${learner.studyStreak || 0} days</p>
          </div>
          <div class="p-4 rounded-lg border border-gray-200 bg-gray-50">
            <p class="text-sm font-medium text-gray-900 mb-1">Timezone</p>
            <p class="text-sm text-gray-600">${learner.timezone || 'Asia/Kolkata'}</p>
          </div>
        </div>
      </section>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Library -->
        <div class="lg:col-span-2 space-y-6">
          <section class="card">
            <h2 class="card-title mb-6">Saved Notes</h2>
            <div class="space-y-3">
              ${notes.map(note => `
                <div class="p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer" onclick="viewNote('${note.id}')">
                  <h4 class="text-sm font-medium text-gray-900">${note.title}</h4>
                  <p class="text-xs text-gray-500 mt-1">${new Date(note.createdAt).toLocaleDateString()}</p>
                </div>
              `).join('')}
              ${notes.length === 0 ? '<p class="text-sm text-gray-500 text-center">No notes saved yet.</p>' : ''}
            </div>
            <button class="w-full py-3 rounded-lg border border-gray-200 bg-white text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors mt-4">
              <i class="fa-solid fa-plus h-4 w-4 mr-2"></i> Add Note
            </button>
          </section>

          <section class="card">
            <h2 class="card-title mb-6">Bookmarks</h2>
            <div class="space-y-3">
              ${bookmarks.map(bm => `
                <div class="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                  <div>
                    <h4 class="text-sm font-medium text-gray-900">${bm.title}</h4>
                    <p class="text-xs text-gray-500">${bm.type}</p>
                  </div>
                  <i class="fa-solid fa-bookmark text-gray-400"></i>
                </div>
              `).join('')}
              ${bookmarks.length === 0 ? '<p class="text-sm text-gray-500 text-center">No bookmarks yet.</p>' : ''}
            </div>
          </section>
        </div>

        <!-- Settings -->
        <div class="space-y-6">
          <section class="card">
            <h2 class="card-title mb-6">Settings</h2>
            <div class="space-y-4">
              <div class="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer">
                <div>
                  <p class="text-sm font-medium text-gray-900">Theme</p>
                  <p class="text-xs text-gray-500">${(learner.preferredTheme || 'light').charAt(0).toUpperCase() + (learner.preferredTheme || 'light').slice(1)}</p>
                </div>
                <span class="text-sm text-gray-600">${learner.preferredTheme || 'light'}</span>
              </div>
              <div class="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer">
                <div>
                  <p class="text-sm font-medium text-gray-900">Teaching Style</p>
                  <p class="text-xs text-gray-500">${(learner.preferredStyle || 'text').charAt(0).toUpperCase() + (learner.preferredStyle || 'text').slice(1)}</p>
                </div>
                <span class="text-sm text-gray-600">${learner.preferredStyle || 'text'}</span>
              </div>
              <div class="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer">
                <div>
                  <p class="text-sm font-medium text-gray-900">Daily Goal</p>
                  <p class="text-xs text-gray-500">${learner.dailyGoalMinutes || 120} minutes</p>
                </div>
                <span class="text-sm text-gray-600">${learner.dailyGoalMinutes || 120} min</span>
              </div>
            </div>
            
            <div class="pt-4 border-t border-gray-200 mt-6">
              <button class="w-full py-3 rounded-lg border border-gray-200 bg-white text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors">
                <i class="fa-solid fa-download h-4 w-4 mr-2"></i> Export Learning Data
              </button>
              <button class="w-full py-3 rounded-lg border border-gray-200 bg-white text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors mt-2">
                <i class="fa-solid fa-gear h-4 w-4 mr-2"></i> Privacy & Security
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  `;
}

function viewNote(id) {
  const notes = JSON.parse(localStorage.getItem('rowiee_notes') || []);
  const note = notes.find(n => n.id === id);
  if (!note) return;
  
  alert(`${note.title}\n\n${note.content}`);
}

// ========================================
// Initialization
// ========================================

document.addEventListener('DOMContentLoaded', () => {
  // Set theme
  setTheme(AppState.theme);
  
  // Set up theme toggle
  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const newTheme = AppState.theme === 'light' ? 'dark' : 'light';
      setTheme(newTheme);
    });
  }
  
  // Set up mobile menu
  const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', toggleMobileSidebar);
  }
  
  // Initialize app (auth + render)
  initApp();
});

// Expose navigate globally for HTML onclick
window.navigate = navigate;
window.startLesson = startLesson;
window.selectDomain = selectDomain;
window.setTeachingMode = setTeachingMode;
window.addPlanItem = addPlanItem;
window.startQuiz = startQuiz;
window.markRevised = markRevised;
window.acceptChallenge = acceptChallenge;
window.viewNote = viewNote;
window.renderPractice = renderPractice;
window.openTeacherWithTopic = openTeacherWithTopic;
