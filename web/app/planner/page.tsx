import { Calendar, Clock, CheckCircle, Play, Plus } from 'lucide-react';

export default function PlannerPage() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold text-navy-900">Study Planner</h1>
          <p className="text-navy-600 mt-1">Your personalized daily learning schedule</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-400 text-white text-sm font-medium shadow-sm hover:bg-blue-500 transition-colors">
          <Plus className="h-4 w-4" /> Add Task
        </button>
      </div>

      {/* Study schedule settings */}
      <section className="bg-white rounded-xl border border-border p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-serif font-bold text-navy-900">Daily Schedule</h2>
          <button className="text-sm font-medium text-blue-500 hover:text-blue-600">Edit</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <ScheduleBlock title="Total Study Time" value="120 min" icon={Clock} />
          <ScheduleBlock title="Learning" value="90 min" icon={Play} color="text-blue-600" />
          <ScheduleBlock title="Assessment & Revision" value="30 min" icon={CheckCircle} color="text-green-600" />
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Today's Plan */}
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-white rounded-xl border border-border p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-serif font-bold text-navy-900">Today's Plan</h2>
              <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded">
                On track
              </span>
            </div>
            <div className="space-y-4">
              <PlanTask
                time="9:00 AM"
                title="Introduction to Neural Networks"
                subject="AI / ML / CS"
                duration="45 min"
                action="Learn"
              />
              <PlanTask
                time="10:00 AM"
                title="Algebra - Quadratic Equations"
                subject="DDCET"
                duration="30 min"
                action="Practice"
              />
              <PlanTask
                time="10:45 AM"
                title="Python Data Structures"
                subject="AI / ML / CS"
                duration="15 min"
                action="Revise"
              />
              <PlanTask
                time="11:00 AM"
                title="Logic & Reasoning Quiz"
                subject="Philosophy"
                duration="30 min"
                action="Assess"
              />
            </div>
          </section>

          {/* Weekly Schedule */}
          <section className="bg-white rounded-xl border border-border p-6 shadow-sm">
            <h2 className="text-xl font-serif font-bold text-navy-900 mb-6">Weekly Schedule</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border">
                    <th className="pb-3 text-left text-sm font-medium text-navy-600">Day</th>
                    <th className="pb-3 text-left text-sm font-medium text-navy-600">Focus</th>
                    <th className="pb-3 text-left text-sm font-medium text-navy-600">Time</th>
                    <th className="pb-3 text-left text-sm font-medium text-navy-600">Status</th>
                  </tr>
                </thead>
                <tbody>
                  <WeekRow day="Today" focus="Neural Networks" time="2h 15m" status="In progress" color="text-blue-600" />
                  <WeekRow day="Tomorrow" focus="Algebra Practice" time="2h 00m" status="Planned" color="text-navy-500" />
                  <WeekRow day="Wed" focus="Logic & Reasoning" time="1h 45m" status="Planned" color="text-navy-500" />
                  <WeekRow day="Thu" focus="Revision Session" time="1h 30m" status="Scheduled" color="text-violet-600" />
                  <WeekRow day="Fri" focus="Weekly Challenge" time="1h 00m" status="Upcoming" color="text-orange-600" />
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Sidebar: Stats & Revisions */}
        <div className="space-y-6">
          <section className="bg-white rounded-xl border border-border p-6 shadow-sm">
            <h2 className="text-xl font-serif font-bold text-navy-900 mb-6">Study Streak</h2>
            <div className="flex flex-col items-center text-center">
              <span className="text-4xl font-serif font-bold text-navy-900">5 days</span>
              <p className="text-sm text-navy-500 mt-1">Current streak</p>
              <p className="text-xs text-navy-400 mt-1">Longest: 12 days</p>
            </div>
          </section>

          <section className="bg-white rounded-xl border border-border p-6 shadow-sm">
            <h2 className="text-xl font-serif font-bold text-navy-900 mb-6">Upcoming Revisions</h2>
            <div className="space-y-3">
              <RevisionItem title="Python Data Structures" due="Tomorrow · 9:00 AM" />
              <RevisionItem title="DDCET Mathematics" due="In 2 days · 10:00 AM" />
              <RevisionItem title="Logic Fallacies" due="In 5 days · 2:00 PM" />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function ScheduleBlock({ title, value, icon: Icon, color }: { title: string; value: string; icon: any; color?: string }) {
  return (
    <div className="p-4 rounded-lg border border-border bg-white text-center">
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center mx-auto mb-3 ${color || 'text-navy-600 bg-navy-50'}`}>
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-lg font-serif font-bold text-navy-900">{value}</p>
      <p className="text-xs text-navy-500 mt-1">{title}</p>
    </div>
  );
}

function PlanTask({ time, title, subject, duration, action }: { time: string; title: string; subject: string; duration: string; action: string }) {
  return (
    <div className="flex items-center gap-4 p-3 rounded-lg border border-border hover:bg-warm-50 transition-colors cursor-pointer">
      <div className="w-16">
        <p className="text-xs font-medium text-navy-900">{time}</p>
        <p className="text-xs text-navy-400">{duration}</p>
      </div>
      <div className="flex-1">
        <p className="text-sm font-medium text-navy-900">{title}</p>
        <p className="text-xs text-navy-500">{subject}</p>
      </div>
      <span className="text-xs font-bold text-blue-500 bg-blue-50 px-2 py-0.5 rounded">{action}</span>
    </div>
  );
}

function WeekRow({ day, focus, time, status, color }: { day: string; focus: string; time: string; status: string; color: string }) {
  return (
    <tr className="border-b border-border hover:bg-warm-50 transition-colors">
      <td className="py-3 text-sm font-medium text-navy-900">{day}</td>
      <td className="py-3 text-sm text-navy-600">{focus}</td>
      <td className="py-3 text-sm text-navy-600">{time}</td>
      <td className="py-3 text-sm font-medium {color}">{status}</td>
    </tr>
  );
}

function RevisionItem({ title, due }: { title: string; due: string }) {
  return (
    <div className="flex items-center justify-between p-2 rounded-lg border border-transparent hover:border-border transition-colors">
      <p className="text-sm text-navy-900">{title}</p>
      <p className="text-xs text-navy-500">{due}</p>
    </div>
  );
}

