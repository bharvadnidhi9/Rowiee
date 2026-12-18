/* ========================================
   ROWIEE — Mock Data for Phase A
   Realistic demo data that behaves like a real app
   ======================================== */

const MOCK_DATA = {
  // Learner profile
  learner: {
    id: 'usr_001',
    name: 'Alex Kumar',
    email: 'alex.kumar@student.edu',
    level: 'beginner',
    dailyGoalMinutes: 120,
    studyStreak: 5,
    longestStreak: 12,
    totalStudyTimeHours: 47.5,
    preferredTheme: 'light',
    preferredStyle: 'text',
    timezone: 'Asia/Kolkata',
    memberSince: '2026-10-15'
  },

  // Learning domains
  domains: [
    {
      id: 'ddcet',
      name: 'DDCET Preparation',
      description: 'Gujarat Diploma-to-Degree Common Entrance Test',
      icon: 'fa-flask',
      color: 'text-orange-600 bg-orange-50',
      topics: 48,
      completed: 12,
      progress: 25,
      subjects: [
        { id: 'ddcet-math', name: 'Mathematics', topics: 16, completed: 5, progress: 31 },
        { id: 'ddcet-physics', name: 'Physics', topics: 16, completed: 4, progress: 25 },
        { id: 'ddcet-chemistry', name: 'Chemistry', topics: 16, completed: 3, progress: 19 }
      ]
    },
    {
      id: 'ai-ml-cs',
      name: 'AI / ML / Computer Science',
      description: 'Beginner to advanced — AI, ML, DL, Programming, DSA',
      icon: 'fa-robot',
      color: 'text-blue-600 bg-blue-50',
      topics: 64,
      completed: 18,
      progress: 28,
      subjects: [
        { id: 'cs-python', name: 'Python Programming', topics: 12, completed: 6, progress: 50 },
        { id: 'cs-ml', name: 'Machine Learning', topics: 14, completed: 5, progress: 36 },
        { id: 'cs-dsa', name: 'Data Structures & Algorithms', topics: 16, completed: 4, progress: 25 },
        { id: 'cs-ai', name: 'Artificial Intelligence', topics: 12, completed: 3, progress: 25 },
        { id: 'cs-dl', name: 'Deep Learning', topics: 10, completed: 0, progress: 0 }
      ]
    },
    {
      id: 'philosophy',
      name: 'Personal Philosophy',
      description: 'Logic, reasoning, critical thinking, ethics',
      icon: 'fa-graduation-cap',
      color: 'text-violet-600 bg-violet-50',
      topics: 32,
      completed: 8,
      progress: 25,
      subjects: [
        { id: 'phil-logic', name: 'Logic & Reasoning', topics: 8, completed: 4, progress: 50 },
        { id: 'phil-ethics', name: 'Ethics & Decision-Making', topics: 10, completed: 2, progress: 20 },
        { id: 'phil-critical', name: 'Critical Thinking', topics: 14, completed: 2, progress: 14 }
      ]
    }
  ],

  // Topics with lessons
  topics: [
    {
      id: 'topic_001',
      title: 'Introduction to Neural Networks',
      subjectId: 'cs-ml',
      subjectName: 'Machine Learning',
      domainId: 'ai-ml-cs',
      status: 'in_progress',
      progress: 65,
      estimatedMinutes: 45,
      description: 'Learn the fundamentals of artificial neural networks, perceptrons, and backpropagation.'
    },
    {
      id: 'topic_002',
      title: 'Algebra - Quadratic Equations',
      subjectId: 'ddcet-math',
      subjectName: 'Mathematics',
      domainId: 'ddcet',
      status: 'needs_revision',
      progress: 30,
      estimatedMinutes: 30,
      description: 'Solving quadratic equations by factoring, completing the square, and quadratic formula.'
    },
    {
      id: 'topic_003',
      title: 'Logical Fallacies',
      subjectId: 'phil-logic',
      subjectName: 'Logic & Reasoning',
      domainId: 'philosophy',
      status: 'not_started',
      progress: 0,
      estimatedMinutes: 40,
      description: 'Identify and avoid common logical fallacies in arguments.'
    },
    {
      id: 'topic_004',
      title: 'Python Data Structures',
      subjectId: 'cs-python',
      subjectName: 'Python Programming',
      domainId: 'ai-ml-cs',
      status: 'in_progress',
      progress: 45,
      estimatedMinutes: 50,
      description: 'Lists, dictionaries, sets, tuples, and their practical applications.'
    },
    {
      id: 'topic_005',
      title: 'Backpropagation Algorithm',
      subjectId: 'cs-ml',
      subjectName: 'Machine Learning',
      domainId: 'ai-ml-cs',
      status: 'not_started',
      progress: 0,
      estimatedMinutes: 60,
      description: 'How neural networks learn through gradient descent and backpropagation.'
    }
  ],

  // Lessons
  lessons: [
    {
      id: 'lesson_001',
      topicId: 'topic_001',
      title: 'Understanding Neural Networks',
      content: {
        title: 'Understanding Neural Networks',
        summary: 'A neural network is a computing system inspired by biological neural networks. It consists of layers of interconnected nodes (neurons) that process information.',
        prerequisites: ['Basic algebra', 'Understanding of functions'],
        steps: [
          'Define what a neuron is in biological and artificial contexts',
          'Explain how neurons connect to form layers',
          'Describe how information flows through a network (forward propagation)',
          'Introduce activation functions and their role',
          'Apply the concept to a simple classification problem'
        ],
        examples: [
          'A simple neural network that classifies images of handwritten digits (MNIST)',
          'Using neural networks to predict house prices based on features'
        ],
        comprehensionQuestions: [
          'What is the role of an activation function in a neural network?',
          'How does forward propagation differ from backward propagation?',
          'Why do we need multiple layers in a neural network?'
        ]
      },
      provider: 'local-template',
      model: 'local-template-v1',
      teachingMode: 'beginner',
      createdAt: '2026-12-15T10:00:00Z'
    }
  ],

  // Assessments
  assessments: [
    {
      id: 'assess_001',
      topicId: 'topic_001',
      title: 'Neural Networks Concept Check',
      level: 'concept',
      timeLimitMinutes: 10,
      questions: [
        {
          id: 'q_001',
          prompt: 'What is the primary purpose of an activation function in a neural network?',
          questionType: 'mcq',
          options: [
            'To initialize weights randomly',
            'To introduce non-linearity so the network can learn complex patterns',
            'To reduce the number of parameters',
            'To normalize input data'
          ],
          correctAnswer: 'To introduce non-linearity so the network can learn complex patterns',
          explanation: 'Without activation functions, a neural network would behave like a single linear regression model, regardless of how many layers it has.',
          rubric: 'Correct answer mentions non-linearity and complex pattern learning.'
        },
        {
          id: 'q_002',
          prompt: 'Which of the following is a common activation function?',
          questionType: 'mcq',
          options: ['ReLU', 'LinearSort', 'DataFilter', 'WeightSplit'],
          correctAnswer: 'ReLU',
          explanation: 'ReLU (Rectified Linear Unit) is one of the most widely used activation functions in deep learning.',
          rubric: 'Correct answer identifies ReLU as a common activation function.'
        },
        {
          id: 'q_003',
          prompt: 'Explain how forward propagation works in a simple 3-layer neural network.',
          questionType: 'short',
          correctAnswer: 'Forward propagation passes input through each layer sequentially, applying weights and activation functions, until the output layer produces a prediction.',
          explanation: 'Forward propagation is the process where input data flows through the network from input to output layer.',
          rubric: 'Award full points if the response mentions sequential layer processing and applying weights/activations.'
        }
      ]
    },
    {
      id: 'assess_002',
      topicId: 'topic_002',
      title: 'Algebra - Quadratic Equations Quiz',
      level: 'concept',
      timeLimitMinutes: 10,
      questions: [
        {
          id: 'q_004',
          prompt: 'Solve: x² - 5x + 6 = 0',
          questionType: 'mcq',
          options: ['x = 2, x = 3', 'x = -2, x = -3', 'x = 1, x = 6', 'x = -1, x = -6'],
          correctAnswer: 'x = 2, x = 3',
          explanation: 'Factor: (x-2)(x-3) = 0, so x = 2 or x = 3.',
          rubric: 'Correct answer identifies both roots.'
        },
        {
          id: 'q_005',
          prompt: 'What is the quadratic formula?',
          questionType: 'mcq',
          options: [
            'x = (-b ± √(b²-4ac)) / 2a',
            'x = (b ± √(b²-4ac)) / 2a',
            'x = (-b ± √(b²+4ac)) / 2a',
            'x = (b ± √(b²+4ac)) / 2a'
          ],
          correctAnswer: 'x = (-b ± √(b²-4ac)) / 2a',
          explanation: 'The quadratic formula solves any quadratic equation ax² + bx + c = 0.',
          rubric: 'Correct answer states the full formula.'
        }
      ]
    }
  ],

  // Assessment attempts (mock history)
  attempts: [
    {
      id: 'attempt_001',
      assessmentId: 'assess_001',
      topicId: 'topic_001',
      totalScore: 2,
      maxScore: 3,
      status: 'completed',
      completedAt: '2026-12-14T14:30:00Z',
      answers: [
        { questionId: 'q_001', response: 'To introduce non-linearity so the network can learn complex patterns', score: 1, isCorrect: true, feedback: 'Correct!', evaluationType: 'deterministic' },
        { questionId: 'q_002', response: 'LinearSort', score: 0, isCorrect: false, feedback: 'Incorrect. ReLU is a common activation function.', evaluationType: 'deterministic' },
        { questionId: 'q_003', response: 'Forward propagation passes input through each layer.', score: 1, isCorrect: true, feedback: 'Good understanding.', evaluationType: 'deterministic' }
      ]
    },
    {
      id: 'attempt_002',
      assessmentId: 'assess_002',
      topicId: 'topic_002',
      totalScore: 1,
      maxScore: 2,
      status: 'completed',
      completedAt: '2026-12-13T09:15:00Z',
      answers: [
        { questionId: 'q_004', response: 'x = 2, x = 3', score: 1, isCorrect: true, feedback: 'Correct!', evaluationType: 'deterministic' },
        { questionId: 'q_005', response: 'x = (b ± √(b²-4ac)) / 2a', score: 0, isCorrect: false, feedback: 'Incorrect. Missing the negative sign before b.', evaluationType: 'deterministic' }
      ]
    }
  ],

  // Mistakes
  mistakes: [
    {
      id: 'mistake_001',
      topicId: 'topic_002',
      attemptId: 'attempt_002',
      description: 'Incorrect answer to quadratic formula question',
      createdAt: '2026-12-13T09:15:00Z',
      revised: false
    },
    {
      id: 'mistake_002',
      topicId: 'topic_001',
      attemptId: 'attempt_001',
      description: 'Incorrect identification of activation function',
      createdAt: '2026-12-14T14:30:00Z',
      revised: true
    }
  ],

  // Mastery
  mastery: [
    { topicId: 'topic_001', topicTitle: 'Introduction to Neural Networks', score: 65, evidenceCount: 2, needsRevision: false },
    { topicId: 'topic_002', topicTitle: 'Algebra - Quadratic Equations', score: 30, evidenceCount: 1, needsRevision: true },
    { topicId: 'topic_003', topicTitle: 'Logical Fallacies', score: 0, evidenceCount: 0, needsRevision: false },
    { topicId: 'topic_004', topicTitle: 'Python Data Structures', score: 45, evidenceCount: 0, needsRevision: false },
    { topicId: 'topic_005', topicTitle: 'Backpropagation Algorithm', score: 0, evidenceCount: 0, needsRevision: false }
  ],

  // Revision schedule
  revisions: [
    { id: 'rev_001', topicId: 'topic_002', topicTitle: 'Algebra - Quadratic Equations', dueAt: '2026-12-18T09:00:00Z', intervalDays: 1, stage: 1, completed: false },
    { id: 'rev_002', topicId: 'topic_001', topicTitle: 'Introduction to Neural Networks', dueAt: '2026-12-20T10:00:00Z', intervalDays: 3, stage: 2, completed: false }
  ],

  // Challenges
  challenges: [
    {
      id: 'challenge_001',
      title: 'Analyze a Philosophical Argument',
      description: 'Read the provided ethical dilemma and construct a well-reasoned argument considering multiple viewpoints.',
      domainId: 'philosophy',
      difficulty: 'medium',
      objectives: [
        'Identify logical fallacies in arguments',
        'Construct valid deductive reasoning',
        'Address counter-arguments effectively'
      ],
      estimatedMinutes: 45,
      deadline: '2026-12-20T23:59:59Z',
      status: 'proposed',
      tasks: [
        { id: 'task_1', title: 'Read the ethical dilemma case study', completed: false },
        { id: 'task_2', title: 'Identify all logical fallacies', completed: false },
        { id: 'task_3', title: 'Write your argument (500 words)', completed: false },
        { id: 'task_4', title: 'Submit for evaluation', completed: false }
      ]
    },
    {
      id: 'challenge_002',
      title: 'Build a Simple Neural Network',
      description: 'Implement a basic neural network from scratch using NumPy to classify handwritten digits.',
      domainId: 'ai-ml-cs',
      difficulty: 'hard',
      objectives: [
        'Implement forward propagation',
        'Implement backpropagation',
        'Train on MNIST dataset'
      ],
      estimatedMinutes: 120,
      deadline: '2026-12-27T23:59:59Z',
      status: 'proposed',
      tasks: [
        { id: 'task_5', title: 'Set up NumPy environment', completed: false },
        { id: 'task_6', title: 'Implement forward pass', completed: false },
        { id: 'task_7', title: 'Implement backpropagation', completed: false },
        { id: 'task_8', title: 'Test on sample data', completed: false }
      ]
    }
  ],

  // Study plan items
  planItems: [
    { topicId: 'topic_001', title: 'Introduction to Neural Networks', action: 'Learn', reason: 'Not started yet · 45 min', time: '9:00 AM', duration: '45 min' },
    { topicId: 'topic_002', title: 'Algebra - Quadratic Equations', action: 'Practice', reason: 'Weak topic · 30 min', time: '10:00 AM', duration: '30 min' },
    { topicId: 'topic_004', title: 'Python Data Structures', action: 'Revise', reason: 'Spaced repetition due', time: '10:45 AM', duration: '15 min' },
    { topicId: 'topic_003', title: 'Logical Fallacies', action: 'Assess', reason: 'Challenge milestone', time: '11:00 AM', duration: '30 min' }
  ],

  // Activity history
  activities: [
    { id: 'act_001', title: 'Completed lesson: Neural Networks', type: 'lesson', time: '2 hours ago', icon: 'fa-graduation-cap', color: 'text-blue-600', score: null },
    { id: 'act_002', title: 'Completed assessment: Algebra Quiz', type: 'test', time: '5 hours ago', icon: 'fa-flask', color: 'text-orange-600', score: '50%' },
    { id: 'act_003', title: 'Revision: Python Data Structures', type: 'revision', time: '1 day ago', icon: 'fa-calendar', color: 'text-violet-600', score: null },
    { id: 'act_004', title: 'Started: Logic Challenge', type: 'challenge', time: '2 days ago', icon: 'fa-trophy', color: 'text-orange-600', score: null },
    { id: 'act_005', title: 'Completed: Python Basics', type: 'lesson', time: '3 days ago', icon: 'fa-graduation-cap', color: 'text-blue-600', score: null }
  ],

  // Notes
  notes: [
    { id: 'note_001', title: 'Neural Network Basics', content: 'Key concept: activation functions introduce non-linearity...', topicId: 'topic_001', createdAt: '2026-12-14T14:00:00Z' },
    { id: 'note_002', title: 'Quadratic Formula Tips', content: 'Remember: b²-4ac is the discriminant...', topicId: 'topic_002', createdAt: '2026-12-13T09:00:00Z' }
  ],

  // Bookmarks
  bookmarks: [
    { id: 'bm_001', title: 'ReLU Activation Function', url: '#', topicId: 'topic_001', type: 'article' },
    { id: 'bm_002', title: 'Python List Comprehension', url: '#', topicId: 'topic_004', type: 'tutorial' }
  ]
};

// LocalStorage keys
const STORAGE_KEYS = {
  learner: 'rowiee_learner',
  topics: 'rowiee_topics',
  lessons: 'rowiee_lessons',
  attempts: 'rowiee_attempts',
  mistakes: 'rowiee_mistakes',
  mastery: 'rowiee_mastery',
  revisions: 'rowiee_revisions',
  challenges: 'rowiee_challenges',
  planItems: 'rowiee_plan_items',
  activities: 'rowiee_activities',
  notes: 'rowiee_notes',
  bookmarks: 'rowiee_bookmarks'
};

// Initialize localStorage with mock data if empty
function initMockData() {
  Object.keys(STORAGE_KEYS).forEach(key => {
    const storageKey = STORAGE_KEYS[key];
    if (!localStorage.getItem(storageKey)) {
      localStorage.setItem(storageKey, JSON.stringify(MOCK_DATA[key] || []));
    }
  });
}

// Generic storage helpers
function getStorage(key) {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : null;
}

function setStorage(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}
