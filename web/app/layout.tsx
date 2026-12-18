import * as React from 'react';
import { Navigation } from '@/components/navigation';
import { Search, Bell, Moon, Sun, Mail, X } from 'lucide-react';
import Link from 'next/link';
import './globals.css';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [darkMode, setDarkMode] = React.useState(false);

  return (
    <html lang="en">
      <body className="bg-warm-50 text-navy-900">
        {/* Mobile sidebar overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/40 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <Navigation />

        {/* Top bar */}
        <header className="h-16 border-b border-border bg-white/80 backdrop-blur flex items-center justify-between px-4 lg:px-6 z-30">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 text-navy-900/60 hover:bg-warm-200 rounded-lg transition-colors"
            >
              {sidebarOpen ? <X className="h-5 w-5" /> : <Mail className="h-5 w-5" />}
            </button>
            <Link href="/" className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-blue-400 flex items-center justify-center">
                <span className="text-white font-bold text-xs">R</span>
              </div>
              <span className="font-serif text-lg font-bold text-navy-900 tracking-tight">ROWIEE</span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden lg:flex items-center gap-1">
              <input
                type="text"
                placeholder="Search topics, lessons..."
                className="w-64 h-9 rounded-lg border border-border bg-white px-3 text-sm focus:ring-2 focus:ring-blue-400 focus:border-transparent outline-none"
              />
              <button className="h-9 rounded-lg bg-blue-400 px-3 text-white hover:bg-blue-500 transition-colors">
                <Search className="h-4 w-4" />
              </button>
            </div>

            <button className="p-2 text-navy-900/60 hover:bg-warm-200 rounded-lg transition-colors">
              <Bell className="h-5 w-5" />
            </button>

            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 text-navy-900/60 hover:bg-warm-200 rounded-lg transition-colors"
            >
              {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>

            <div className="relative">
              <button className="flex items-center gap-2 p-2 hover:bg-warm-200 rounded-lg transition-colors">
                <div className="w-7 h-7 rounded-full bg-blue-400 flex items-center justify-center text-white font-medium text-xs">
                  U
                </div>
                <span className="text-sm font-medium text-navy-900 hidden sm:block">Learner</span>
                <span className="h-3 w-3 rounded-full bg-blue-400 absolute top-1 right-1" />
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto bg-warm-50 p-4 lg:p-6">
          {children}
        </main>
      </body>
    </html>
  );
}

