import { Trophy, Play, Clock, CheckCircle, List, Send } from 'lucide-react';

export default function ChallengesPage() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold text-navy-900">Challenge of the Week</h1>
          <p className="text-navy-600 mt-1">Test your knowledge with weekly challenges</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-400 text-white text-sm font-medium shadow-sm hover:bg-blue-500 transition-colors">
          <Trophy className="h-4 w-4" /> New Challenge
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Active Challenge */}
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-8 text-white shadow-lg">
            <div className="flex items-center justify-between mb-6">
              <div>
                <span className="text-blue-100 text-xs font-bold tracking-wider uppercase">Active Challenge</span>
                <h2 className="text-2xl font-serif font-bold mt-1">Analyze a Philosophical Argument</h2>
              </div>
              <div className="flex items-center gap-2">
                <span className="bg-blue-700 px-3 py-1 rounded-full text-xs font-medium">Logic · 45 min</span>
                <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-medium">Deadline: Dec 20</span>
              </div>
            </div>
            <p className="text-blue-100/90 mb-6 line-clamp-2">
              Read the provided ethical dilemma and construct a well-reasoned argument. Consider multiple viewpoints, identify assumptions, and defend your position with logical reasoning.
            </p>
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-blue-100 mb-3">Objectives</h3>
              <ul className="space-y-2 text-blue-100/90">
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  <span>Identify logical fallacies in arguments</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  <span>Construct valid deductive reasoning</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  <span>Address counter-arguments effectively</span>
                </li>
              </ul>
            </div>
            <button className="w-full py-3 rounded-lg bg-white text-blue-600 font-medium hover:bg-blue-50 transition-colors">
              Start Challenge
            </button>
          </section>

          {/* Challenge Tasks */}
          <section className="bg-white rounded-xl border border-border p-6 shadow-sm">
            <h2 className="text-xl font-serif font-bold text-navy-900 mb-6">Tasks</h2>
            <div className="space-y-3">
              <ChallengeTaskItem
                number={1}
                title="Read the ethical dilemma case study"
                completed={true}
              />
              <ChallengeTaskItem
                number={2}
                title="Identify all logical fallacies"
                completed={true}
              />
              <ChallengeTaskItem
                number={3}
                title="Write your argument (500 words)"
                completed={false}
              />
              <ChallengeTaskItem
                number={4}
                title="Submit for evaluation"
                completed={false}
              />
            </div>
          </section>

          {/* Submission */}
          <section className="bg-white rounded-xl border border-border p-6 shadow-sm">
            <h2 className="text-xl font-serif font-bold text-navy-900 mb-6">Submit Your Work</h2>
            <textarea
              className="w-full h-48 rounded-lg border border-border p-4 text-navy-900 focus:ring-2 focus:ring-blue-400 focus:border-transparent outline-none"
              placeholder="Type your argument here..."
            />
            <div className="mt-4 flex items-center gap-3">
              <p className="text-xs text-navy-500">0 / 2000 words</p>
              <button className="ml-auto px-4 py-2 rounded-lg bg-blue-400 text-white text-sm font-medium shadow-sm hover:bg-blue-500 transition-colors">
                <Send className="h-4 w-4 mr-2" /> Submit
              </button>
            </div>
          </section>
        </div>

        {/* Sidebar: History & Stats */}
        <div className="space-y-6">
          <section className="bg-white rounded-xl border border-border p-6 shadow-sm">
            <h2 className="text-xl font-serif font-bold text-navy-900 mb-6">Challenge History</h2>
            <div className="space-y-3">
              <HistoryItem title="Logic & Reasoning Challenge" score="85%" date="Dec 10" status="Completed" />
              <HistoryItem title="AI Ethics Challenge" score="72%" date="Dec 3" status="Completed" />
              <HistoryItem title="DDCET Practice Challenge" score="91%" date="Nov 26" status="Completed" />
            </div>
          </section>

          <section className="bg-white rounded-xl border border-border p-6 shadow-sm">
            <h2 className="text-xl font-serif font-bold text-navy-900 mb-6">Categories</h2>
            <div className="space-y-2">
              <CategoryItem name="DDCET" count={5} />
              <CategoryItem name="AI/ML" count={8} />
              <CategoryItem name="Programming" count={6} />
              <CategoryItem name="Computer Science" count={4} />
              <CategoryItem name="Logic" count={7} />
              <CategoryItem name="Philosophy" count={6} />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function ChallengeTaskItem({ number, title, completed }: { number: number; title: string; completed: boolean }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-lg border border-transparent hover:bg-warm-50 transition-colors">
      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
        completed ? 'bg-green-600 text-white' : 'bg-warm-100 text-navy-500'
      }`}>
        {completed ? <CheckCircle className="h-4 w-4" /> : <span className="text-sm font-bold">{number}</span>}
      </div>
      <p className={`text-sm ${completed ? 'text-navy-500 line-through' : 'text-navy-900'}`}>{title}</p>
    </div>
  );
}

function HistoryItem({ title, score, date, status }: { title: string; score: string; date: string; status: string }) {
  return (
    <div className="flex items-center justify-between p-2 rounded-lg border border-transparent hover:bg-warm-50 transition-colors">
      <div>
        <p className="text-sm text-navy-900">{title}</p>
        <p className="text-xs text-navy-500">{date}</p>
      </div>
      <div className="text-right">
        <p className="text-sm font-bold text-navy-900">{score}</p>
        <p className="text-xs text-navy-400">{status}</p>
      </div>
    </div>
  );
}

function CategoryItem({ name, count }: { name: string; count: number }) {
  return (
    <div className="flex justify-between text-sm p-2 rounded-lg border border-transparent hover:bg-warm-50 transition-colors">
      <span className="text-navy-600">{name}</span>
      <span className="text-navy-900 font-medium">{count} challenges</span>
    </div>
  );
}

