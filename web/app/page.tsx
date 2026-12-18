import Link from 'next/link';
import { GraduationCap, Bot, Calendar, TestTube, Trophy, Clock, CheckCircle } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold text-navy-900">Good morning</h1>
          <p className="text-navy-600 mt-1">Ready to learn something today?</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-white text-navy-900 text-sm font-medium shadow-sm hover:bg-warm-100 transition-colors">
            <Clock className="h-4 w-4" /> Today&apos;s goal: 2h
          </button>
          <button className="px-4 py-2 rounded-lg bg-blue-400 text-white text-sm font-medium shadow-sm hover:bg-blue-500 transition-colors">
            Start Learning
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-border p-5 shadow-sm">
          <p className="text-sm text-navy-500">Study Streak</p>
          <p className="text-2xl font-serif font-bold text-navy-900">3 days</p>
          <p className="text-xs text-green-600 mt-1">+1 today</p>
        </div>
        <div className="bg-white rounded-xl border border-border p-5 shadow-sm">
          <p className="text-sm text-navy-500">Study Time</p>
          <p className="text-2xl font-serif font-bold text-navy-900">4.5h</p>
          <p className="text-xs text-blue-600 mt-1">vs 2h goal</p>
        </div>
        <div className="bg-white rounded-xl border border-border p-5 shadow-sm">
          <p className="text-sm text-navy-500">Topics Mastered</p>
          <p className="text-2xl font-serif font-bold text-navy-900">12</p>
          <p className="text-xs text-violet-600 mt-1">+2 this week</p>
        </div>
        <div className="bg-white rounded-xl border border-border p-5 shadow-sm">
          <p className="text-sm text-navy-500">Assessments</p>
          <p className="text-2xl font-serif font-bold text-navy-900">8</p>
          <p className="text-xs text-orange-600 mt-1">84% avg</p>
        </div>
      </div>

      <section className="bg-white rounded-xl border border-border p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-serif font-bold text-navy-900">Today&apos;s Plan</h2>
          <Link href="/planner" className="text-sm font-medium text-blue-500 hover:text-blue-600">
            View full plan →
          </Link>
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-4 p-3 rounded-lg border border-border hover:bg-warm-50 transition-colors">
            <span className="text-xs font-bold text-blue-500 bg-blue-50 px-2 py-1 rounded">Learn</span>
            <div className="flex-1">
              <p className="text-sm font-medium text-navy-900">Introduction to Machine Learning</p>
              <p className="text-xs text-navy-500">Not started yet · 45 min</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-3 rounded-lg border border-border hover:bg-warm-50 transition-colors">
            <span className="text-xs font-bold text-orange-600 bg-orange-50 px-2 py-1 rounded">Practice</span>
            <div className="flex-1">
              <p className="text-sm font-medium text-navy-900">DDCET Mathematics - Algebra</p>
              <p className="text-xs text-navy-500">Weak topic · 30 min</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-3 rounded-lg border border-border hover:bg-warm-50 transition-colors">
            <span className="text-xs font-bold text-violet-600 bg-violet-50 px-2 py-1 rounded">Revise</span>
            <div className="flex-1">
              <p className="text-sm font-medium text-navy-900">Python Data Structures</p>
              <p className="text-xs text-navy-500">Spaced repetition due</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-3 rounded-lg border border-border hover:bg-warm-50 transition-colors">
            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">Assess</span>
            <div className="flex-1">
              <p className="text-sm font-medium text-navy-900">Logic &amp; Reasoning Quiz</p>
              <p className="text-xs text-navy-500">Challenge milestone</p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-white rounded-xl border border-border p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-serif font-bold text-navy-900">Continue Learning</h2>
              <Link href="/learning" className="text-sm font-medium text-blue-500 hover:text-blue-600">
                All subjects →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg border border-border bg-white hover:shadow-md transition-colors cursor-pointer">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-medium text-navy-500">AI / ML / Computer Science</span>
                  <span className="text-xs font-bold text-navy-900">65%</span>
                </div>
                <div className="w-full bg-warm-100 rounded-full h-2">
                  <div className="bg-blue-400 h-2 rounded-full" style={{ width: "65%" }} />
                </div>
                <p className="text-sm text-navy-600 mt-2">Introduction to Neural Networks</p>
              </div>
              <div className="p-4 rounded-lg border border-border bg-white hover:shadow-md transition-colors cursor-pointer">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-medium text-navy-500">DDCET Preparation</span>
                  <span className="text-xs font-bold text-navy-900">30%</span>
                </div>
                <div className="w-full bg-warm-100 rounded-full h-2">
                  <div className="bg-blue-400 h-2 rounded-full" style={{ width: "30%" }} />
                </div>
                <p className="text-sm text-navy-600 mt-2">Mathematics - Algebra Basics</p>
              </div>
            </div>
          </section>

          <section className="bg-white rounded-xl border border-border p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-serif font-bold text-navy-900">Challenge of the Week</h2>
              <Link href="/challenges" className="text-sm font-medium text-blue-500 hover:text-blue-600">
                View challenge →
              </Link>
            </div>
            <div className="bg-blue-50 rounded-lg p-5 border border-blue-100">
              <h3 className="font-bold text-navy-900 mb-2">Analyze a Philosophical Argument</h3>
              <p className="text-navy-600 text-sm mb-4">
                Read the provided ethical dilemma and construct a well-reasoned argument.
              </p>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-blue-600 bg-blue-100 px-2 py-1 rounded">Logic · 45 min</span>
                <span className="text-xs text-navy-500">Deadline: Sun, Dec 20</span>
              </div>
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="bg-white rounded-xl border border-border p-6 shadow-sm">
            <h2 className="text-xl font-serif font-bold text-navy-900 mb-6">Learning Environments</h2>
            <div className="space-y-3">
              <Link href="/learning/ddcet" className="flex items-center gap-4 p-3 rounded-lg border border-border bg-white hover:bg-warm-50 hover:border-blue-200 transition-colors">
                <div className="w-10 h-10 rounded-lg text-orange-600 bg-orange-50 flex items-center justify-center">
                  <TestTube className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-navy-900">DDCET Preparation</p>
                  <p className="text-xs text-navy-500">Gujarat Diploma-to-Degree entrance exam</p>
                </div>
              </Link>
              <Link href="/learning/ai-ml" className="flex items-center gap-4 p-3 rounded-lg border border-border bg-white hover:bg-warm-50 hover:border-blue-200 transition-colors">
                <div className="w-10 h-10 rounded-lg text-blue-600 bg-blue-50 flex items-center justify-center">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-navy-900">AI / ML / Computer Science</p>
                  <p className="text-xs text-navy-500">Beginner to advanced technical learning</p>
                </div>
              </Link>
              <Link href="/learning/philosophy" className="flex items-center gap-4 p-3 rounded-lg border border-border bg-white hover:bg-warm-50 hover:border-blue-200 transition-colors">
                <div className="w-10 h-10 rounded-lg text-violet-600 bg-violet-50 flex items-center justify-center">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-navy-900">Personal Philosophy</p>
                  <p className="text-xs text-navy-500">Logic, reasoning, critical thinking</p>
                </div>
              </Link>
            </div>
          </section>

          <section className="bg-white rounded-xl border border-border p-6 shadow-sm">
            <h2 className="text-xl font-serif font-bold text-navy-900 mb-6">Upcoming Revisions</h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-2 rounded-lg border border-transparent hover:border-border transition-colors">
                <p className="text-sm text-navy-900">Python Data Structures</p>
                <p className="text-xs text-navy-500">Tomorrow</p>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg border border-transparent hover:border-border transition-colors">
                <p className="text-sm text-navy-900">DDCET Mathematics</p>
                <p className="text-xs text-navy-500">In 2 days</p>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg border border-transparent hover:border-border transition-colors">
                <p className="text-sm text-navy-900">Logic &amp; Reasoning</p>
                <p className="text-xs text-navy-500">In 5 days</p>
              </div>
            </div>
          </section>
        </div>
      </div>

      <section className="bg-white rounded-xl border border-border p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-serif font-bold text-navy-900">Recent Activity</h2>
          <Link href="/space" className="text-sm font-medium text-blue-500 hover:text-blue-600">
            View all →
          </Link>
        </div>
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 rounded-lg border border-transparent hover:bg-warm-50 transition-colors">
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
              <GraduationCap className="h-4 w-4" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-navy-900">Completed lesson: Neural Networks</p>
              <p className="text-xs text-navy-500">2 hours ago</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-lg border border-transparent hover:bg-warm-50 transition-colors">
            <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center text-orange-600">
              <TestTube className="h-4 w-4" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-navy-900">Completed assessment: Algebra Quiz</p>
              <p className="text-xs text-navy-500">5 hours ago</p>
            </div>
            <span className="text-sm font-medium text-green-600">84%</span>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-lg border border-transparent hover:bg-warm-50 transition-colors">
            <div className="w-8 h-8 rounded-lg bg-violet-50 flex items-center justify-center text-violet-600">
              <Calendar className="h-4 w-4" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-navy-900">Revision: Python Data Structures</p>
              <p className="text-xs text-navy-500">1 day ago</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
