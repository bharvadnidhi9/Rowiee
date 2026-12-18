'use client';

import { Home, GraduationCap, Bot, Calendar, TestTube, Trophy, Sparkles, Menu, X, User } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';

const navigation = [
  { name: 'Home', href: '/', icon: Home },
  { name: 'My Learning', href: '/learning', icon: GraduationCap },
  { name: 'AI Teacher', href: '/teacher', icon: Bot },
  { name: 'Study Planner', href: '/planner', icon: Calendar },
  { name: 'Practice & Tests', href: '/tests', icon: TestTube },
  { name: 'Challenges', href: '/challenges', icon: Trophy },
  { name: 'My Space', href: '/space', icon: Sparkles },
];

export function Navigation() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  return (
    <>
      <aside className="fixed left-0 top-0 h-full w-64 bg-white border-r border-border z-40 transform transition-transform duration-300 lg:translate-x-0 lg:static -translate-x-full lg:flex flex-col">
        <div className="px-4 py-6 flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-400 flex items-center justify-center">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <span className="font-serif text-xl font-bold text-navy-900 tracking-tight">ROWIEE</span>
        </div>

        <nav className="flex-1 px-2 py-2 space-y-1 overflow-y-auto">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg py-2 px-3 text-sm font-medium transition-colors ${
                  isActive ? 'bg-blue-50' : ''
                }`}
              >
                <Icon className={`h-5 w-5 ${isActive ? 'text-blue-500' : 'text-navy-700/70'}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="px-4 py-4 border-t border-border">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-warm-200 flex items-center justify-center text-navy-900 font-medium text-xs">
              U
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-navy-900 truncate">Learner</p>
              <p className="text-xs text-navy-500/60 truncate">Personal AI Teacher</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}
    </>
  );
}

