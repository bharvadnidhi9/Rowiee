import { Play, TestTube, Clock, List, CheckCircle, TrendingDown, Award } from 'lucide-react';

export default function TestsPage() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold text-navy-900">Practice & Tests</h1>
          <p className="text-navy-600 mt-1">Evaluate your understanding and track progress</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-400 text-white text-sm font-medium shadow-sm hover:bg-blue-500 transition-colors">
          <Play className="h-4 w-4" /> New Practice
        </button>
      </div>

      {/* Assessment categories */}
      <section className="bg-white rounded-xl border border-border p-6 shadow-sm">
        <h2 className="text-xl font-serif font-bold text-navy-900 mb-6">Choose Assessment Type</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <TestCard
            name="Quick Practice"
            description="5-10 questions on a single topic"
            icon={Play}
            color="text-blue-600 bg-blue-50"
            time="10 min"
          />
          <TestCard
            name="Topic Test"
            description="Comprehensive topic assessment"
            icon={TestTube}
            color="text-violet-600 bg-violet-50"
            time="20 min"
          />
          <TestCard
            name="Mock Exam"
            description="Full-length timed examination"
            icon={Clock}
            color="text-orange-600 bg-orange-50"
            time="60 min"
          />
          <TestCard
            name="Mistake Notebook"
            description="Review your incorrect answers"
            icon={List}
            color="text-green-600 bg-green-50"
            time="Self-paced"
          />
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent results */}
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-white rounded-xl border border-border p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-serif font-bold text-navy-900">Recent Results</h2>
              <button className="text-sm font-medium text-blue-500 hover:text-blue-600">View all</button>
            </div>
            <div className="space-y-4">
              <ResultRow
                topic="Introduction to Neural Networks"
                score="78%"
                status="Passed"
                time="2 hours ago"
                icon={Award}
                color="text-green-600"
              />
              <ResultRow
                topic="Algebra - Quadratic Equations"
                score="62%"
                status="Needs improvement"
                time="1 day ago"
                icon={TrendingDown}
                color="text-orange-600"
              />
              <ResultRow
                topic="Logical Fallacies"
                score="91%"
                status="Excellent"
                time="2 days ago"
                icon={Award}
                color="text-green-600"
              />
            </div>
          </section>

          {/* Weak topics */}
          <section className="bg-white rounded-xl border border-border p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-serif font-bold text-navy-900">Mistake Notebook</h2>
              <p className="text-sm text-navy-500">Topics that need your attention</p>
            </div>
            <div className="space-y-3">
              <WeakTopicItem topic="Backpropagation Algorithm" mistakes={4} lastAttempt="3 days ago" />
              <WeakTopicItem topic="Gradient Descent" mistakes={3} lastAttempt="5 days ago" />
              <WeakTopicItem topic="Convolutional Neural Networks" mistakes={2} lastAttempt="1 week ago" />
            </div>
          </section>
        </div>

        {/* Sidebar: Quick stats */}
        <div className="space-y-6">
          <section className="bg-white rounded-xl border border-border p-6 shadow-sm">
            <h2 className="text-xl font-serif font-bold text-navy-900 mb-6">Assessment Stats</h2>
            <div className="space-y-4">
              <StatRow label="Tests Taken" value="24" />
              <StatRow label="Average Score" value="76%" />
              <StatRow label="Best Score" value="94%" />
              <StatRow label="Improvement" value="+12%" color="text-green-600" />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function TestCard({ name, description, icon: Icon, color, time }: { name: string; description: string; icon: any; color: string; time: string }) {
  return (
    <div className="p-5 rounded-xl border border-border bg-white hover:shadow-md transition-colors cursor-pointer">
      <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center mb-4`}>
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="text-lg font-serif font-bold text-navy-900 mb-2">{name}</h3>
      <p className="text-sm text-navy-600 mb-4 line-clamp-2">{description}</p>
      <p className="text-xs font-medium text-navy-900">{time}</p>
    </div>
  );
}

function ResultRow({ topic, score, status, time, icon: Icon, color }: { topic: string; score: string; status: string; time: string; icon: any; color: string }) {
  return (
    <div className="flex items-center gap-4 p-3 rounded-lg border border-transparent hover:bg-warm-50 transition-colors">
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="flex-1">
        <p className="text-sm text-navy-900">{topic}</p>
        <p className="text-xs text-navy-500">{time}</p>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-navy-600">{status}</span>
        <span className="text-sm font-bold text-navy-900">{score}</span>
      </div>
    </div>
  );
}

function WeakTopicItem({ topic, mistakes, lastAttempt }: { topic: string; mistakes: number; lastAttempt: string }) {
  return (
    <div className="flex items-center justify-between p-2 rounded-lg border border-transparent hover:border-border transition-colors">
      <div>
        <p className="text-sm text-navy-900">{topic}</p>
        <p className="text-xs text-navy-500">{lastAttempt}</p>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs text-navy-600">{mistakes} mistake(s)</span>
        <button className="text-xs text-blue-500 hover:text-blue-600">Review</button>
      </div>
    </div>
  );
}

function StatRow({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-navy-500">{label}</span>
      <span className="font-medium text-navy-900 {color || ''}">{value}</span>
    </div>
  );
}

