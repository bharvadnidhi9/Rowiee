'use client';

import { useState, useEffect, useRef } from 'react';
import { Send, Bot, Menu, X, Copy, Code, Square, Maximize, Play } from 'lucide-react';
import { chatWithTeacher, ChatMessage } from '@/lib/api';

export const dynamic = 'force-dynamic';

const TEACHING_MODES = [
  { id: 'beginner', name: 'Beginner', description: 'Simple explanations with everyday analogies' },
  { id: 'professor', name: 'Professor', description: 'Technical depth with formal terminology' },
  { id: 'socratic', name: 'Socratic', description: 'Questions and guided reasoning' },
  { id: 'exam', name: 'Exam Mode', description: 'Examination-focused preparation' },
];

export default function TeacherPage() {
  const [mode, setMode] = useState('beginner');
  const [messages, setMessages] = useState<{ role: 'user' | 'teacher'; content: string }[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | undefined>(undefined);
  const [topicId, setTopicId] = useState<string | undefined>(undefined);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = input;
    setInput('');
    setLoading(true);
    setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);

    try {
      const response = await chatWithTeacher({
        message: userMessage,
        topic_id: topicId,
        session_id: sessionId,
      });
      setSessionId(response.session_id);
      setMessages((prev) => [...prev, { role: 'teacher', content: response.reply }]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'teacher',
          content: "I'm having trouble connecting to the AI teacher. Please make sure the backend is running and try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-warm-50">
      {/* Left: Mode selector */}
      <div className="hidden lg:w-80 flex-col border-r border-border bg-white p-6">
        <h2 className="text-xl font-serif font-bold text-navy-900 mb-6">AI Teacher</h2>

        <div className="space-y-3 mb-8">
          <p className="text-sm font-medium text-navy-900">Teaching Mode</p>
          {TEACHING_MODES.map((m) => {
            const isActive = mode === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className={`w-full flex items-start gap-3 p-3 rounded-lg border transition-colors ${
                  isActive
                    ? 'bg-blue-50 border-blue-200'
                    : 'border-transparent hover:bg-warm-100'
                }`}
              >
                <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-blue-500' : 'bg-navy-300'} mt-1.5`} />
                <div>
                  <p className="text-sm font-medium text-navy-900">{m.name}</p>
                  <p className="text-xs text-navy-500">{m.description}</p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="space-y-3">
          <p className="text-sm font-medium text-navy-900">Quick Actions</p>
          <div className="space-y-2">
            <button className="w-full flex items-center gap-2 p-2 rounded-lg border border-border bg-white text-sm text-navy-600 hover:bg-warm-50 transition-colors">
              <Square className="h-4 w-4" /> Explain differently
            </button>
            <button className="w-full flex items-center gap-2 p-2 rounded-lg border border-border bg-white text-sm text-navy-600 hover:bg-warm-50 transition-colors">
              <Code className="h-4 w-4" /> Give me an example
            </button>
            <button className="w-full flex items-center gap-2 p-2 rounded-lg border border-border bg-white text-sm text-navy-600 hover:bg-warm-50 transition-colors">
              <Bot className="h-4 w-4" /> Make it simpler
            </button>
            <button className="w-full flex items-center gap-2 p-2 rounded-lg border border-border bg-white text-sm text-navy-600 hover:bg-warm-50 transition-colors">
              <Play className="h-4 w-4" /> Start knowledge check
            </button>
          </div>
        </div>
      </div>

      {/* Right: Chat workspace */}
      <div className="flex-1 flex flex-col bg-[#0F172A] text-slate-200">
        <header className="h-16 border-b border-slate-700 bg-[#0F172A]/80 backdrop-blur flex items-center justify-between px-6 z-10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center">
              <Bot className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-100">{TEACHING_MODES.find((m) => m.id === mode)?.name} Mode</p>
              <p className="text-xs text-slate-400">ROWIEE AI Teacher</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="p-2 text-slate-400 hover:text-white transition-colors">
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-slate-400">
              <Bot className="h-12 w-12 mb-3 opacity-50" />
              <p className="text-sm">Start a conversation with your AI teacher</p>
              <p className="text-xs text-slate-500 mt-2">Ask about any topic you're studying</p>
            </div>
          )}

          <div className="space-y-4">
            {messages.map((msg, i) => (
              <div key={i} className={`flex gap-4 max-w-[80%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : 'ml-0'}`}>
                <div className={`p-4 rounded-xl rounded-tr-none max-w-xs break-words ${
                  msg.role === 'user'
                    ? 'bg-blue-500 text-white'
                    : 'bg-slate-800 text-slate-200 border border-slate-700'
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex gap-4 ml-0">
                <div className="bg-slate-800 p-4 rounded-xl rounded-tr-none border border-slate-700 animate-pulse">
                  <div className="h-4 bg-slate-700 rounded w-3/4 mb-2" />
                  <div className="h-4 bg-slate-700 rounded w-1/2" />
                </div>
              </div>
            )}
          </div>
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSend} className="p-6 border-t border-slate-700 bg-[#0F172A]">
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask your teacher anything..."
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-slate-100 focus:ring-2 focus:ring-blue-400 focus:border-transparent outline-none disabled:opacity-50"
                disabled={loading}
              />
              <div className="absolute right-3 top-3 text-slate-500">
                {topicId ? <Bot className="h-4 w-4" /> : <Code className="h-4 w-4" />}
              </div>
            </div>
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              <Send className="h-4 w-4" /> Send
            </button>
          </div>
          <p className="text-xs text-slate-500 mt-2 text-center">
            Responses are generated through ROWIEE's secure backend. AI responses may occasionally be inaccurate - always verify important information.
          </p>
        </form>
      </div>
    </div>
  );
}

