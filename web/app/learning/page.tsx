import { GraduationCap, Bot, TestTube, BookOpen, ChevronRight } from 'lucide-react';
import Link from 'next/link';

interface SubjectCardProps {
  name: string;
  description: string;
  icon: any;
  color: string;
  topics: number;
  completed: number;
  href: string;
}

export default function MyLearningPage() {
  const subjects = [
    {
      name: 'DDCET Preparation',
      description: 'Gujarat Diploma-to-Degree entrance exam - verified syllabus',
      icon: TestTube,
      color: 'text-orange-600 bg-orange-50',
      topics: 48,
      completed: 12,
      href: '/learning/ddcet',
    },
    {
      name: 'AI / ML / Computer Science',
      description: 'Beginner to advanced - AI, ML, DL, Programming, DSA',
      icon: Bot,
      color: 'text-blue-600 bg-blue-50',
      topics: 64,
      completed: 18,
      href: '/learning/ai-ml',
    },
    {
      name: 'Personal Philosophy',
      description: 'Logic, reasoning, critical thinking, ethics',
      icon: GraduationCap,
      color: 'text-violet-600 bg-violet-50',
      topics: 32,
      completed: 8,
      href: '/learning/philosophy',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold text-navy-900">My Learning</h1>
          <p className="text-navy-600 mt-1">Select a learning environment to begin</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {subjects.map((subject) => (
          <SubjectCard key={subject.name} {...subject} />
        ))}
      </div>

      {/* Recent subjects quick access */}
      <section className="bg-white rounded-xl border border-border p-6 shadow-sm">
        <h2 className="text-xl font-serif font-bold text-navy-900 mb-6">Quick Access</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <QuickAccessItem
            title="Introduction to Neural Networks"
            subject="AI / ML / CS"
            progress={65}
            next="Continue lesson"
          />
          <QuickAccessItem
            title="Algebra - Quadratic Equations"
            subject="DDCET"
            progress={30}
            next="Start practice"
          />
          <QuickAccessItem
            title="Logical Fallacies"
            subject="Philosophy"
            progress={0}
            next="Begin lesson"
          />
          <QuickAccessItem
            title="Python Data Structures"
            subject="AI / ML / CS"
            progress={45}
            next="Take assessment"
          />
        </div>
      </section>
    </div>
  );
}

function SubjectCard({ name, description, icon: Icon, color, topics, completed, href }: SubjectCardProps) {
  const progress = Math.round((completed / topics) * 100);
  return (
    <Link href={href} className="group">
      <div className="bg-white rounded-xl border border-border p-6 shadow-sm hover:shadow-md transition-colors cursor-pointer">
        <div className="flex items-center justify-between mb-6">
          <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
            <Icon className="h-6 w-6" />
          </div>
          <ChevronRight className="h-4 w-4 text-navy-300 group-hover:text-blue-400 transition-colors" />
        </div>
        <h3 className="text-lg font-serif font-bold text-navy-900 mb-2">{name}</h3>
        <p className="text-sm text-navy-600 mb-4 line-clamp-2">{description}</p>
        <div className="space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-navy-500">Topics</span>
            <span className="text-navy-900 font-medium">{completed} / {topics}</span>
          </div>
          <div className="w-full bg-warm-100 rounded-full h-1.5">
            <div className={`bg-blue-400 h-1.5 rounded-full transition-all duration-500`} style={{ width: `${progress}%` }} />
          </div>
          <p className="text-xs text-navy-500">{progress}% complete</p>
        </div>
      </div>
    </Link>
  );
}

function QuickAccessItem({ title, subject, progress, next }: { title: string; subject: string; progress: number; next: string }) {
  return (
    <div className="bg-white rounded-lg border border-border p-4 shadow-sm hover:shadow-md transition-colors cursor-pointer">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-navy-500">{subject}</span>
        <span className="text-xs font-bold text-navy-900">{progress}%</span>
      </div>
      <h4 className="text-sm font-medium text-navy-900 mb-1">{title}</h4>
      <p className="text-xs text-navy-500 mb-3">{next}</p>
      <div className="w-full bg-warm-100 rounded-full h-1">
        <div className="bg-blue-400 h-1 rounded-full" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}

