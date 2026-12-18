import { BookOpen, GraduationCap, Play, Clock, ChevronRight } from 'lucide-react';

interface Topic {
  id: string;
  title: string;
  status: string;
  progress: number;
  estimatedMinutes: number;
}

const topics: Topic[] = [
  { id: '1', title: 'Introduction to Neural Networks', status: 'in_progress', progress: 65, estimatedMinutes: 45 },
  { id: '2', title: 'Backpropagation Algorithm', status: 'not_started', progress: 0, estimatedMinutes: 60 },
  { id: '3', title: 'Gradient Descent Optimization', status: 'not_started', progress: 0, estimatedMinutes: 50 },
  { id: '4', title: 'Convolutional Neural Networks', status: 'not_started', progress: 0, estimatedMinutes: 70 },
  { id: '5', title: 'Transfer Learning', status: 'not_started', progress: 0, estimatedMinutes: 40 },
];

export default function SubjectDetailPage({
  params,
}: {
  params: { subjectId: string };
}) {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold text-navy-900">AI / ML / Computer Science</h1>
          <p className="text-navy-600 mt-1">Structured learning path from beginner to advanced</p>
        </div>
        <button className="px-4 py-2 rounded-lg bg-blue-400 text-white text-sm font-medium shadow-sm hover:bg-blue-500 transition-colors">
          <Play className="h-4 w-4 mr-2" /> Start Next Topic
        </button>
      </div>

      <div className="space-y-6">
        {topics.map((topic) => (
          <TopicCard key={topic.id} topic={topic} />
        ))}
      </div>
    </div>
  );
}

function TopicCard({ topic }: { topic: Topic }) {
  const statusColors: Record<string, string> = {
    not_started: 'text-navy-400 border-navy-200',
    in_progress: 'text-blue-600 border-blue-200 bg-blue-50',
    needs_revision: 'text-orange-600 border-orange-200 bg-orange-50',
    demonstrated: 'text-green-600 border-green-200 bg-green-50',
  };

  return (
    <div className="bg-white rounded-xl border border-border p-5 shadow-sm hover:shadow-md transition-colors cursor-pointer">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={`w-8 h-8 rounded-lg ${statusColors[topic.status] === 'text-blue-600 border-blue-200 bg-blue-50' ? 'bg-blue-100' : 'bg-white'} flex items-center justify-center`}>
            <Play className="h-4 w-4 text-blue-600" />
          </div>
          <h3 className="font-semibold text-navy-900">{topic.title}</h3>
        </div>
        <span className={`text-xs font-medium px-2 py-1 rounded ${statusColors[topic.status]}`}>
          {topic.status.replace(/_/g, ' ')}
        </span>
      </div>
      <div className="w-full bg-warm-100 rounded-full h-2">
        <div className={`h-2 rounded-full transition-all duration-500`} style={{ width: `${topic.progress}%` }} />
      </div>
      <div className="flex items-center justify-between mt-3">
        <span className="text-xs text-navy-500">{topic.estimatedMinutes} min read</span>
        <ChevronRight className="h-3 w-3 text-navy-300" />
      </div>
    </div>
  );
}
