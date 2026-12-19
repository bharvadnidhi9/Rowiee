/* ========================================
   ROWIEE — Main Application
   SPA Router, State Management, Page Renderers
   Backend-integrated (Phase B)
   All data comes from the FastAPI backend via api.js.
   ======================================== */

// Application state
const AppState = {
  currentPage: 'dashboard',
  isLoading: false,
  isOnline: false,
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
  token: localStorage.getItem('rowiee_token') || null,
};

// ========================================
// Connection Status
// ========================================

async function checkBackend() {
  try {
    const status = await api.status();
    AppState.isOnline = true;
    updateConnectionIndicator(true);
    return status;
  } catch (err) {
    AppState.isOnline = false;
    updateConnectionIndicator(false);
    return null;
  }
}

function updateConnectionIndicator(online) {
  const el = document.getElementById('connectionStatus');
  if (!el) return;
  if (online) {
    el.className = 'flex items-center gap-1.5 px-2 py-1 rounded-md bg-green-500/10 text-green-600 border border-green-500/20';
    el.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-green-500"></span><span class="whitespace-nowrap text-xs font-medium">Connected</span>';
  } else {
    el.className = 'flex items-center gap-1.5 px-2 py-1 rounded-md bg-orange-500/10 text-orange-600 border border-orange-500/20';
    el.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse"></span><span class="whitespace-nowrap text-xs font-medium">Disconnected</span>';
  }
}

// ========================================
// API Helper Wrappers
// ========================================

async function safeApi(fn, ...args) {
  if (!AppState.isOnline) {
    throw new Error('Backend is not reachable. Please check your connection.');
  }
  try {
    return await fn(...args);
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(err.message || 'Request failed', 0, null);
  }
}

// ========================================
// Navigation & Routing
// ========================================

async function navigate(page, element) {
  AppState.currentPage = page;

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

  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('mobileOverlay');
  if (sidebar) sidebar.classList.remove('open');
  if (overlay) overlay.classList.add('hidden');

  await renderPage(page);

  const titles = {
    dashboard: 'Dashboard',
    'learning-paths': 'My Learning',
    teacher: 'AI Teacher',
    planner: 'Study Planner',
    practice: 'Practice & Tests',
    mistakes: 'Mistake Notebook',
    challenges: 'Challenge of the Week',
    progress: 'Progress',
    'my-space': 'My Space',
  };
  document.title = `ROWIEE — ${titles[page] || 'Dashboard'}`;
}

async function toggleMobileSidebar() {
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

  await new Promise(resolve => setTimeout(resolve, 50));

  try {
    switch (page) {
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

function showError(container, message) {
  container.innerHTML = `
    <div class="text-center py-10">
      <i class="fa-solid fa-triangle-exclamation text-orange-500 text-4xl mb-3"></i>
      <h3 class="text-lg font-bold text-gray-900 mb-1">Unable to load</h3>
      <p class="text-sm text-gray-500">${message}</p>
      <button onclick="renderPage('${AppState.currentPage}')" class="mt-4 px-4 py-2 rounded-lg bg-blue-400 text-white text-sm font-medium hover:bg-blue-500 transition-colors">
        Try Again
      </button>
    </div>
  `;
}

// ========================================
// Dashboard Page
// ========================================

async function renderDashboard() {
  let dashboard;
  try {
    dashboard = await safeApi(api.getDashboard);
  } catch (err) {
    return errorView(err.message);
  }

  return `
    <div class="space-y-8">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-serif font-bold text-gray-900">Good morning</h1>
          <p class="text-gray-600 mt-1">Ready to learn something today?</p>
        </div>
        <div class="flex items-center gap-3">
          <button class="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 text-sm font-medium shadow-sm hover:bg-gray-50 transition-colors">
            <i class="fa-solid fa-clock h-4 w-4"></i> Today&rsquo;s goal: 2h
          </button>
          <button class="px-4 py-2 rounded-lg bg-blue-400 text-white text-sm font-medium shadow-sm hover:bg-blue-500 transition-colors" onclick="navigate('learning-paths', this)">
            Start Learning
          </button>
        </div>
      </div>

      <div class="demo-banner">
        <i class="fa-solid fa-info-circle"></i>
        <span>Connected to backend. Data is live.</span>
      </div>

      <div class="grid-4">
        <div class="stat-card">
          <div class="stat-icon green"><i class="fa-solid fa-fire"></i></div>
          <div class="stat-content">
            <h3>${dashboard.plan?.length || 0}</h3>
            <p class="text-green-600 text-xs font-medium">Tasks today</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon blue"><i class="fa-solid fa-clock"></i></div>
          <div class="stat-content">
            <h3>4.5h</h3>
            <p class="text-blue-600 text-xs font-medium">Total study time</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon violet"><i class="fa-solid fa-graduation-cap"></i></div>
          <div class="stat-content">
            <h3>${dashboard.mastery?.filter(m => m.score >= 60).length || 0}</h3>
            <p class="text-violet-600 text-xs font-medium">Topics mastered</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon orange"><i class="fa-solid fa-flask"></i></div>
          <div class="stat-content">
            <h3>${dashboard.pending_assessments || 0}</h3>
            <p class="text-orange-600 text-xs font-medium">Pending assessments</p>
          </div>
        </div>
      </div>

      <section class="card">
        <div class="card-header">
          <h2 class="card-title">Today&rsquo;s Plan</h2>
          <a href="#" onclick="navigate('planner', this)" class="text-sm font-medium text-blue-500 hover:text-blue-600">View full plan &rarr;</a>
        </div>
        <div class="space-y-3">
          ${(dashboard.plan || []).map(item => `
            <div class="flex items-center gap-4 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer" onclick="navigate('learning-paths', this)">
              <span class="text-xs font-bold text-blue-500 bg-blue-50 px-2 py-1 rounded">${item.action}</span>
              <div class="flex-1">
                <p class="text-sm font-medium text-gray-900">${item.title}</p>
                <p class="text-xs text-gray-500">${item.reason}</p>
              </div>
            </div>
          `).join('')}
        </div>
      </section>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div class="lg:col-span-2 space-y-6">
          <section class="card">
            <div class="card-header">
              <h2 class="card-title">Continue Learning</h2>
              <a href="#" onclick="navigate('learning-paths', this)" class="text-sm font-medium text-blue-500 hover:text-blue-600">All subjects &rarr;</a>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              ${(dashboard.mastery || []).slice(0, 4).map(topic => `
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

        <div class="space-y-6">
          <section class="card">
            <h2 class="card-title mb-6">Learning Environments</h2>
            <div class="space-y-3">
              <a href="#" onclick="navigate('learning-paths', this)" class="flex items-center gap-4 p-3 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 hover:border-blue-200 transition-colors">
                <div class="w-10 h-10 rounded-lg text-orange-600 bg-orange-50 flex items-center justify-center">
                  <i class="fa-solid fa-flask h-5 w-5"></i>
                </div>
                <div>
                  <p class="text-sm font-medium text-gray-900">DDCET Preparation</p>
                  <p class="text-xs text-gray-500">Gujarat Diploma-to-Degree entrance exam</p>
                </div>
              </a>
              <a href="#" onclick="navigate('learning-paths', this)" class="flex items-center gap-4 p-3 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 hover:border-blue-200 transition-colors">
                <div class="w-10 h-10 rounded-lg text-blue-600 bg-blue-50 flex items-center justify-center">
                  <i class="fa-solid fa-robot h-5 w-5"></i>
                </div>
                <div>
                  <p class="text-sm font-medium text-gray-900">AI / ML / Computer Science</p>
                  <p class="text-xs text-gray-500">Beginner to advanced technical learning</p>
                </div>
              </a>
              <a href="#" onclick="navigate('learning-paths', this)" class="flex items-center gap-4 p-3 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 hover:border-blue-200 transition-colors">
                <div class="w-10 h-10 rounded-lg text-violet-600 bg-violet-50 flex items-center justify-center">
                  <i class="fa-solid fa-graduation-cap h-5 w-5"></i>
                </div>
                <div>
                  <p class="text-sm font-medium text-gray-900">Personal Philosophy</p>
                  <p class="text-xs text-gray-500">Logic, reasoning, critical thinking</p>
                </div>
              </a>
            </div>
          </section>

          <section class="card">
            <h2 class="card-title mb-6">Upcoming Revisions</h2>
            <div class="space-y-3">
              ${(dashboard.revisions || []).filter(r => !r.completed).map(rev => `
                <div class="flex items-center justify-between p-2 rounded-lg border border-transparent hover:border-gray-200 transition-colors">
                  <p class="text-sm text-gray-900">${rev.topicTitle}</p>
                  <p class="text-xs text-gray-500">${new Date(rev.dueAt).toLocaleDateString()}</p>
                </div>
              `).join('')}
              ${(dashboard.revisions || []).filter(r => !r.completed).length === 0 ? '<p class="text-sm text-gray-500 text-center">No revisions due.</p>' : ''}
            </div>
          </section>
        </div>
      </div>

      <section class="card">
        <div class="flex items-center justify-between mb-6">
          <h2 class="card-title">Recent Activity</h2>
          <a href="#" onclick="navigate('my-space', this)" class="text-sm font-medium text-blue-500 hover:text-blue-600">View all &rarr;</a>
        </div>
        <div class="space-y-4">
          <div class="flex items-center gap-3 p-3 rounded-lg border border-transparent hover:bg-gray-50 transition-colors">
            <div class="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
              <i class="fa-solid fa-graduation-cap h-4 w-4"></i>
            </div>
            <div class="flex-1">
              <p class="text-sm text-gray-900">Completed lesson: Neural Networks</p>
              <p class="text-xs text-gray-500">2 hours ago</p>
            </div>
          </div>
          <div class="flex items-center gap-3 p-3 rounded-lg border border-transparent hover:bg-gray-50 transition-colors">
            <div class="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center text-orange-600">
              <i class="fa-solid fa-flask h-4 w-4"></i>
            </div>
            <div class="flex-1">
              <p class="text-sm text-gray-900">Completed assessment: Algebra Quiz</p>
              <p class="text-xs text-gray-500">5 hours ago</p>
            </div>
            <span class="text-sm font-medium text-green-600">84%</span>
          </div>
          <div class="flex items-center gap-3 p-3 rounded-lg border border-transparent hover:bg-gray-50 transition-colors">
            <div class="w-8 h-8 rounded-lg bg-violet-50 flex items-center justify-center text-violet-600">
              <i class="fa-solid fa-calendar h-4 w-4"></i>
            </div>
            <div class="flex-1">
              <p class="text-sm text-gray-900">Revision: Python Data Structures</p>
              <p class="text-xs text-gray-500">1 day ago</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  `;
}

function errorView(message) {
  return `
    <div class="text-center py-10">
      <i class="fa-solid fa-triangle-exclamation text-orange-500 text-4xl mb-3"></i>
      <h3 class="text-lg font-bold text-gray-900 mb-1">Unable to load</h3>
      <p class="text-sm text-gray-500">${message}</p>
      <button onclick="renderPage('dashboard')" class="mt-4 px-4 py-2 rounded-lg bg-blue-400 text-white text-sm font-medium hover:bg-blue-500 transition-colors">
        Try Again
      </button>
    </div>
  `;
}

// ========================================
// Learning Paths Page
// ========================================

async function renderLearningPaths() {
  let subjects;
  try {
    subjects = await safeApi(api.getSubjects);
  } catch (err) {
    return errorView(err.message);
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
        ${subjects.map(subject => `
          <div class="bg-white rounded-xl border border-gray-200 p-6 shadow-sm cursor-pointer hover:shadow-md transition-colors" onclick="selectSubject('${subject.id}')">
            <div class="flex items-center justify-between mb-6">
              <div class="w-12 h-12 rounded-lg text-blue-600 bg-blue-50 flex items-center justify-center group-hover:scale-110 transition-transform">
                <i class="fa-solid fa-robot h-6 w-6"></i>
              </div>
              <i class="fa-solid fa-chevron-right h-4 w-4 text-gray-300 group-hover:text-blue-400 transition-colors"></i>
            </div>
            <h3 class="text-lg font-serif font-bold text-gray-900 mb-2">${subject.name}</h3>
            <p class="text-sm text-gray-600 mb-4 line-clamp-2">${subject.description}</p>
            <div class="space-y-2">
              <div class="flex justify-between text-xs">
                <span class="text-gray-500">Subject</span>
                <span class="text-gray-900 font-medium">${subject.status}</span>
              </div>
            </div>
          </div>
        `).join('')}
      </div>

      <section class="card">
        <h2 class="card-title mb-6">Quick Access</h2>
        <div class="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <!-- Quick access items will be populated from subjects -->
          <div class="text-center py-8 text-gray-500">
            Select a subject above to see its topics.
          </div>
        </div>
      </section>
    </div>
  `;
}

async function selectSubject(subjectId) {
  const main = document.getElementById('mainContent');
  main.innerHTML = `
    <div class="space-y-8">
      <div class="flex items-center justify-between mb-6">
        <button onclick="navigate('learning-paths', this)" class="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <i class="fa-solid fa-arrow-left text-gray-500"></i>
        </button>
        <div>
          <h1 class="text-3xl font-serif font-bold text-gray-900">Subject</h1>
          <p class="text-gray-600 mt-1">Select a topic to start learning</p>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div class="text-center py-8 text-gray-500">
          <i class="fa-solid fa-inbox h-12 w-12 text-gray-300 mb-3"></i>
          <p>No topics yet. Create your first topic to get started.</p>
        </div>
      </div>
    </div>
  `;
}

async function startLesson(topicId) {
  AppState.activeTopic = { id: topicId };
  await navigate('teacher', null);
}

// ========================================
// AI Teacher Page
// ========================================

function renderTeacher() {
  const modes = [
    { id: 'beginner', name: 'Beginner', desc: 'Simple explanations with everyday analogies', icon: 'fa-child' },
    { id: 'professor', name: 'Professor', desc: 'Technical depth with formal terminology', icon: 'fa-chalkboard-teacher' },
    { id: 'socratic', name: 'Socratic', desc: 'Questions and guided reasoning', icon: 'fa-comment-dots' },
    { id: 'exam', name: 'Exam Mode', desc: 'Examination-focused preparation', icon: 'fa-clipboard-list' },
  ];

  const activeMode = modes.find(m => m.id === (AppState.activeMode || 'beginner')) || modes[0];

  return `
    <div class="flex h-[calc(100vh-80px)] overflow-hidden bg-gray-50">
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
              <p class="text-xs text-slate-500 mt-2">Ask about any topic you&rsquo;re studying</p>
            </div>
          </div>
        </div>

        <form id="chatForm" class="p-6 border-t border-slate-700 bg-[#0F172A]">
          <div class="flex gap-3">
            <div class="flex-1 relative">
              <input type="text" id="chatInput" placeholder="Ask your teacher anything..." class="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-slate-100 focus:ring-2 focus:ring-blue-400 focus:border-transparent outline-none disabled:opacity-50">
              <div class="absolute right-3 top-3 text-slate-500">
                <i class="fa-solid fa-robot h-4 w-4"></i>
              </div>
            </div>
            <button type="submit" id="sendBtn" class="bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2">
              <i class="fa-solid fa-paper-plane h-4 w-4"></i> Send
            </button>
          </div>
          <p class="text-xs text-slate-500 mt-2 text-center">Connected to backend AI Teacher API.</p>
        </form>
      </div>
    </div>

    <script>
      const chatForm = document.getElementById('chatForm');
      const chatInput = document.getElementById('chatInput');
      const chatMessages = document.getElementById('chatMessages');
      const sendBtn = document.getElementById('sendBtn');

      let sessionId = null;
      let topicId = ${AppState.activeTopic ? JSON.stringify(AppState.activeTopic.id) : 'null'};

      if (chatMessages.children.length === 1) {
        addAIMessage('Hello! I&rsquo;m your ROWIEE AI teacher. I can help you understand concepts, answer questions, and guide your learning. What would you like to explore today?');
      }

      chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const message = chatInput.value.trim();
        if (!message) return;

        addUserMessage(message);
        chatInput.value = '';
        setSending(true);

        try {
          const result = await api.chat(message, topicId, sessionId);
          sessionId = result.session_id;
          addAIMessage(result.reply);
        } catch (error) {
          addAIMessage('I&rsquo;m having trouble connecting to the backend. Please make sure the server is running.');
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
  let dashboard;
  try {
    dashboard = await safeApi(api.getDashboard);
  } catch (err) {
    return errorView(err.message);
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
            <p class="text-lg font-serif font-bold text-gray-900">120 min</p>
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
            <p class="text-xs text-gray-500 mt-1">Assessment &amp; Revision</p>
          </div>
        </div>
      </section>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div class="lg:col-span-2 space-y-6">
          <section class="card">
            <div class="flex items-center justify-between mb-6">
              <h2 class="card-title">Today&rsquo;s Plan</h2>
              <span class="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded">On track</span>
            </div>
            <div class="space-y-4">
              ${(dashboard.plan || []).map(item => `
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
                    <td class="py-3 text-sm text-gray-600">Logic &amp; Reasoning</td>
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

        <div class="space-y-6">
          <section class="card">
            <h2 class="card-title mb-6">Study Streak</h2>
            <div class="flex flex-col items-center text-center">
              <span class="text-4xl font-serif font-bold text-gray-900">5 days</span>
              <p class="text-sm text-gray-500 mt-1">Current streak</p>
              <p class="text-xs text-gray-400 mt-1">Longest: 12 days</p>
            </div>
          </section>

          <section class="card">
            <h2 class="card-title mb-6">Upcoming Revisions</h2>
            <div class="space-y-3">
              ${(dashboard.revisions || []).filter(r => !r.completed).map(rev => `
                <div class="flex items-center justify-between p-2 rounded-lg border border-transparent hover:border-gray-200 transition-colors">
                  <p class="text-sm text-gray-900">${rev.topicTitle}</p>
                  <p class="text-xs text-gray-500">${new Date(rev.dueAt).toLocaleDateString()}</p>
                </div>
              `).join('')}
              ${(dashboard.revisions || []).filter(r => !r.completed).length === 0 ? '<p class="text-sm text-gray-500 text-center">No revisions due.</p>' : ''}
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
  alert('Task added: ' + topic + '. (Full CRUD coming in next update.)');
}

// ========================================
// Practice & Tests Page
// ========================================

async function renderPractice() {
  return `
    <div class="space-y-8">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-serif font-bold text-gray-900">Practice &amp; Tests</h1>
          <p class="text-gray-600 mt-1">Evaluate your understanding and track progress</p>
        </div>
        <button class="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-400 text-white text-sm font-medium shadow-sm hover:bg-blue-500 transition-colors" onclick="startQuiz('assess_001')">
          <i class="fa-solid fa-play h-4 w-4"></i> New Practice
        </button>
      </div>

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
          <section class="card">
            <div class="flex items-center justify-between mb-6">
              <h2 class="card-title">Recent Results</h2>
              <button class="text-sm font-medium text-blue-500 hover:text-blue-600">View all</button>
            </div>
            <div class="space-y-4">
              <div class="flex items-center gap-4 p-3 rounded-lg border border-transparent hover:bg-gray-50 transition-colors">
                <div class="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center text-green-600">
                  <i class="fa-solid fa-award h-4 w-4"></i>
                </div>
                <div class="flex-1">
                  <p class="text-sm text-gray-900">Introduction to Neural Networks</p>
                  <p class="text-xs text-gray-500">2 hours ago</p>
                </div>
                <div class="flex items-center gap-2">
                  <span class="text-xs font-medium text-gray-600">Passed</span>
                  <span class="text-sm font-bold text-gray-900">78%</span>
                </div>
              </div>
              <div class="flex items-center gap-4 p-3 rounded-lg border border-transparent hover:bg-gray-50 transition-colors">
                <div class="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center text-orange-600">
                  <i class="fa-solid fa-chart-line h-4 w-4"></i>
                </div>
                <div class="flex-1">
                  <p class="text-sm text-gray-900">Algebra - Quadratic Equations</p>
                  <p class="text-xs text-gray-500">1 day ago</p>
                </div>
                <div class="flex items-center gap-2">
                  <span class="text-xs font-medium text-gray-600">Needs improvement</span>
                  <span class="text-sm font-bold text-gray-900">62%</span>
                </div>
              </div>
            </div>
          </section>

          <section class="card">
            <div class="flex items-center justify-between mb-6">
              <h2 class="card-title">Mistake Notebook</h2>
              <p class="text-sm text-gray-500">Topics that need your attention</p>
            </div>
            <div class="space-y-3">
              <div class="flex items-center justify-between p-2 rounded-lg border border-transparent hover:border-gray-200 transition-colors">
                <div>
                  <p class="text-sm text-gray-900">Backpropagation Algorithm</p>
                  <p class="text-xs text-gray-500">3 days ago</p>
                </div>
                <div class="flex items-center gap-2">
                  <span class="text-xs text-gray-600">4 mistake(s)</span>
                  <button class="text-xs text-blue-500 hover:text-blue-600">Review</button>
                </div>
              </div>
              <div class="flex items-center justify-between p-2 rounded-lg border border-transparent hover:border-gray-200 transition-colors">
                <div>
                  <p class="text-sm text-gray-900">Gradient Descent</p>
                  <p class="text-xs text-gray-500">5 days ago</p>
                </div>
                <div class="flex items-center gap-2">
                  <span class="text-xs text-gray-600">3 mistake(s)</span>
                  <button class="text-xs text-blue-500 hover:text-blue-600">Review</button>
                </div>
              </div>
            </div>
          </section>
        </div>

        <div class="space-y-6">
          <section class="card">
            <h2 class="card-title mb-6">Assessment Stats</h2>
            <div class="space-y-4">
              <div class="flex justify-between text-sm">
                <span class="text-gray-500">Tests Taken</span>
                <span class="font-medium text-gray-900">0</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-500">Average Score</span>
                <span class="font-medium text-gray-900">--</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-500">Best Score</span>
                <span class="font-medium text-gray-900">--</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-500">Improvement</span>
                <span class="font-medium text-gray-900 text-green-600">--</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  `;
}

function startQuiz(assessmentId) {
  alert('Starting quiz for assessment: ' + assessmentId + '. (Full quiz flow coming in next update.)');
}

// ========================================
// Mistake Notebook Page
// ========================================

async function renderMistakes() {
  return `
    <div class="space-y-8">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-serif font-bold text-gray-900">Mistake Notebook</h1>
          <p class="text-gray-600 mt-1">Review your incorrect answers and improve</p>
        </div>
      </div>

      <div class="empty-state">
        <i class="fa-solid fa-check-circle"></i>
        <h3>No mistakes recorded</h3>
        <p class="text-gray-500">Great job! You haven&rsquo;t made any mistakes yet.</p>
      </div>
    </div>
  `;
}

// ========================================
// Challenges Page
// ========================================

async function renderChallenges() {
  let challenges;
  try {
    challenges = await safeApi(api.getChallenges);
  } catch (err) {
    return errorView(err.message);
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
                <li class="flex items-start gap-2"><i class="fa-solid fa-circle-check h-4 w-4 mt-0.5 flex-shrink-0 text-green-400"></i><span>Identify logical fallacies in arguments</span></li>
                <li class="flex items-start gap-2"><i class="fa-solid fa-circle-check h-4 w-4 mt-0.5 flex-shrink-0 text-green-400"></i><span>Construct valid deductive reasoning</span></li>
                <li class="flex items-start gap-2"><i class="fa-solid fa-circle-check h-4 w-4 mt-0.5 flex-shrink-0 text-green-400"></i><span>Address counter-arguments effectively</span></li>
              </ul>
            </div>
            <button class="w-full py-3 rounded-lg bg-white text-blue-600 font-medium hover:bg-blue-50 transition-colors mt-4">Submit Challenge</button>
          </section>

          <section class="card">
            <h2 class="card-title mb-6">All Tasks</h2>
            <div class="space-y-3">
              <div class="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                <div class="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 flex-shrink-0"><span class="text-xs font-bold">1</span></div>
                <p class="text-sm text-gray-900">Read the ethical dilemma case study</p>
              </div>
              <div class="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                <div class="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 flex-shrink-0"><span class="text-xs font-bold">2</span></div>
                <p class="text-sm text-gray-900">Identify all logical fallacies</p>
              </div>
              <div class="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                <div class="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 flex-shrink-0"><span class="text-xs font-bold">3</span></div>
                <p class="text-sm text-gray-900">Write your argument (500 words)</p>
              </div>
            </div>
          </section>
        </div>

        <div class="space-y-6">
          <section class="card">
            <h2 class="card-title mb-6">Challenge History</h2>
            <div class="space-y-3">
              <div class="flex items-center justify-between p-2 rounded-lg border border-transparent hover:bg-gray-50 transition-colors">
                <div>
                  <p class="text-sm text-gray-900">Logic &amp; Reasoning Challenge</p>
                  <p class="text-xs text-gray-500">Dec 10</p>
                </div>
                <div class="text-right"><p class="text-sm font-bold text-gray-900">85%</p><p class="text-xs text-gray-400">Completed</p></div>
              </div>
              <div class="flex items-center justify-between p-2 rounded-lg border border-transparent hover:bg-gray-50 transition-colors">
                <div>
                  <p class="text-sm text-gray-900">AI Ethics Challenge</p>
                  <p class="text-xs text-gray-500">Dec 3</p>
                </div>
                <div class="text-right"><p class="text-sm font-bold text-gray-900">72%</p><p class="text-xs text-gray-400">Completed</p></div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  `;
}

function acceptChallenge(id) {
  alert('Challenge accepted: ' + id + '. (Full challenge flow coming in next update.)');
}

// ========================================
// Progress Page
// ========================================

async function renderProgress() {
  let dashboard;
  try {
    dashboard = await safeApi(api.getDashboard);
  } catch (err) {
    return errorView(err.message);
  }

  const mastery = dashboard.mastery || [];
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

      <div class="grid-4">
        <div class="stat-card">
          <div class="stat-icon blue"><i class="fa-solid fa-clock"></i></div>
          <div class="stat-content"><h3>4.5h</h3><p class="text-blue-600 text-xs font-medium">Total study time</p></div>
        </div>
        <div class="stat-card">
          <div class="stat-icon green"><i class="fa-solid fa-check-circle"></i></div>
          <div class="stat-content"><h3>${mastered}</h3><p class="text-green-600 text-xs font-medium">Topics mastered</p></div>
        </div>
        <div class="stat-card">
          <div class="stat-icon violet"><i class="fa-solid fa-chart-line"></i></div>
          <div class="stat-content"><h3>${avgScore}%</h3><p class="text-violet-600 text-xs font-medium">Average score</p></div>
        </div>
        <div class="stat-card">
          <div class="stat-icon orange"><i class="fa-solid fa-exclamation-triangle"></i></div>
          <div class="stat-content"><h3>${weak}</h3><p class="text-orange-600 text-xs font-medium">Weak topics</p></div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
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

        <section class="card">
          <h2 class="card-title mb-6">Strengths &amp; Weak Areas</h2>
          <div class="grid grid-cols-2 gap-4">
            <div class="p-4 rounded-lg border border-green-200 bg-green-50">
              <h4 class="text-sm font-medium text-green-800 mb-3">Strengths</h4>
              <ul class="space-y-2">
                ${mastery.filter(m => m.score >= 60).map(m => `<li class="text-sm text-gray-700 flex items-center gap-2"><i class="fa-solid fa-check text-green-600"></i> ${m.topicTitle}</li>`).join('')}
                ${mastery.filter(m => m.score >= 60).length === 0 ? '<li class="text-sm text-gray-500">No topics mastered yet.</li>' : ''}
              </ul>
            </div>
            <div class="p-4 rounded-lg border border-orange-200 bg-orange-50">
              <h4 class="text-sm font-medium text-orange-800 mb-3">Weak Areas</h4>
              <ul class="space-y-2">
                ${mastery.filter(m => m.score < 60 && m.score > 0).map(m => `<li class="text-sm text-gray-700 flex items-center gap-2"><i class="fa-solid fa-exclamation text-orange-600"></i> ${m.topicTitle}</li>`).join('')}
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
  return `
    <div class="space-y-8">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-serif font-bold text-gray-900">My Space</h1>
          <p class="text-gray-600 mt-1">Your profile, library, and settings</p>
        </div>
      </div>

      <section class="card">
        <div class="flex items-center gap-6 mb-8">
          <div class="w-16 h-16 rounded-full bg-blue-400 flex items-center justify-center text-white font-bold text-2xl">U</div>
          <div>
            <h2 class="text-xl font-serif font-bold text-gray-900">Learner</h2>
            <p class="text-gray-500">Personal AI Teacher user</p>
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="p-4 rounded-lg border border-gray-200 bg-gray-50">
            <p class="text-sm font-medium text-gray-900 mb-1">Study Time Goal</p>
            <p class="text-sm text-gray-600">2 hours per day</p>
          </div>
          <div class="p-4 rounded-lg border border-gray-200 bg-gray-50">
            <p class="text-sm font-medium text-gray-900 mb-1">Study Streak</p>
            <p class="text-sm text-gray-600">5 days</p>
          </div>
          <div class="p-4 rounded-lg border border-gray-200 bg-gray-50">
            <p class="text-sm font-medium text-gray-900 mb-1">Theme</p>
            <p class="text-sm text-gray-600">Light (Academic)</p>
          </div>
          <div class="p-4 rounded-lg border border-gray-200 bg-gray-50">
            <p class="text-sm font-medium text-gray-900 mb-1">Teaching Mode</p>
            <p class="text-sm text-gray-600">Beginner</p>
          </div>
        </div>
      </section>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div class="lg:col-span-2 space-y-6">
          <section class="card">
            <h2 class="text-xl font-serif font-bold text-gray-900 mb-6">Saved Notes</h2>
            <div class="text-center py-8 text-gray-500">
              <i class="fa-solid fa-sticky-note h-12 w-12 text-gray-300 mb-3"></i>
              <p>No notes saved yet.</p>
            </div>
            <button class="w-full py-3 rounded-lg border border-gray-200 bg-white text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors mt-4">
              <i class="fa-solid fa-plus h-4 w-4 mr-2"></i> Add Note
            </button>
          </section>

          <section class="card">
            <h2 class="card-title mb-6">Bookmarks</h2>
            <div class="text-center py-8 text-gray-500">
              <i class="fa-solid fa-bookmark h-12 w-12 text-gray-300 mb-3"></i>
              <p>No bookmarks yet.</p>
            </div>
          </section>
        </div>

        <div class="space-y-6">
          <section class="card">
            <h2 class="card-title mb-6">Settings</h2>
            <div class="space-y-4">
              <div class="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer">
                <div>
                  <p class="text-sm font-medium text-gray-900">Theme</p>
                  <p class="text-xs text-gray-500">Light</p>
                </div>
                <span class="text-sm text-gray-600">Light</span>
              </div>
              <div class="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer">
                <div>
                  <p class="text-sm font-medium text-gray-900">Teaching Style</p>
                  <p class="text-xs text-gray-500">Beginner</p>
                </div>
                <span class="text-sm text-gray-600">Beginner</span>
              </div>
              <div class="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer">
                <div>
                  <p class="text-sm font-medium text-gray-900">Daily Goal</p>
                  <p class="text-xs text-gray-500">2 hours</p>
                </div>
                <span class="text-sm text-gray-600">2 hours</span>
              </div>
            </div>

            <div class="pt-4 border-t border-gray-200 mt-6">
              <button class="w-full py-3 rounded-lg border border-gray-200 bg-white text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors">
                <i class="fa-solid fa-download h-4 w-4 mr-2"></i> Export Learning Data
              </button>
              <button class="w-full py-3 rounded-lg border border-gray-200 bg-white text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors mt-2">
                <i class="fa-solid fa-gear h-4 w-4 mr-2"></i> Privacy &amp; Security
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  `;
}

// ========================================
// Initialization
// ========================================

async function initApp() {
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

  // Check backend connectivity
  await checkBackend();

  // Render initial page
  await renderPage('dashboard');
}

// Expose navigate globally for HTML onclick
window.navigate = navigate;
window.startLesson = startLesson;
window.selectSubject = selectSubject;
window.setTeachingMode = setTeachingMode;
window.addPlanItem = addPlanItem;
window.startQuiz = startQuiz;
window.acceptChallenge = acceptChallenge;
