'use client';

import { useState } from 'react';

export const dynamic = 'force-dynamic';
import { User, BookOpen, History, Settings, Bell, Save, Bookmark } from 'lucide-react';

export default function MySpacePage() {
  const [activeTab, setActiveTab] = useState('profile');

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'library', label: 'Library', icon: BookOpen },
    { id: 'history', label: 'History', icon: History },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold text-navy-900">My Space</h1>
          <p className="text-navy-600 mt-1">Your profile, library, and settings</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-border">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-4 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.id
                ? 'border-blue-500 text-blue-600'
                : 'text-navy-500 hover:text-navy-700 border-transparent'
            }`}
          >
            <tab.icon className="h-4 w-4" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {activeTab === 'profile' && <ProfileTab />}
      {activeTab === 'library' && <LibraryTab />}
      {activeTab === 'history' && <HistoryTab />}
      {activeTab === 'settings' && <SettingsTab />}
    </div>
  );
}

function ProfileTab() {
  return (
    <div className="bg-white rounded-xl border border-border p-6 shadow-sm">
      <div className="flex items-center gap-6 mb-8">
        <div className="w-16 h-16 rounded-full bg-blue-400 flex items-center justify-center text-white font-bold text-2xl">U</div>
        <div>
          <h2 className="text-xl font-serif font-bold text-navy-900">Learner Profile</h2>
          <p className="text-navy-500">Personal AI Teacher user</p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-4 rounded-lg border border-border bg-warm-50">
          <p className="text-sm font-medium text-navy-900 mb-1">Display Name</p>
          <p className="text-sm text-navy-600">Learner</p>
        </div>
        <div className="p-4 rounded-lg border border-border bg-warm-50">
          <p className="text-sm font-medium text-navy-900 mb-1">Study Time Goal</p>
          <p className="text-sm text-navy-600">2 hours per day</p>
        </div>
        <div className="p-4 rounded-lg border border-border bg-warm-50">
          <p className="text-sm font-medium text-navy-900 mb-1">Preferred Theme</p>
          <p className="text-sm text-navy-600">Light (Academic)</p>
        </div>
        <div className="p-4 rounded-lg border border-border bg-warm-50">
          <p className="text-sm font-medium text-navy-900 mb-1">Teaching Mode</p>
          <p className="text-sm text-navy-600">Beginner</p>
        </div>
      </div>
    </div>
  );
}

function LibraryTab() {
  return (
    <div className="bg-white rounded-xl border border-border p-6 shadow-sm">
      <h2 className="text-xl font-serif font-bold text-navy-900 mb-6">Library</h2>
      <p className="text-navy-500">Your saved lessons, bookmarks, and notes</p>
      <div className="mt-6 flex gap-4">
        <button className="flex-1 flex items-center gap-2 p-3 rounded-lg border border-border bg-white text-sm text-navy-600 hover:bg-warm-50 transition-colors">
          <Save className="h-4 w-4" /> Saved Lessons (3)
        </button>
        <button className="flex-1 flex items-center gap-2 p-3 rounded-lg border border-border bg-white text-sm text-navy-600 hover:bg-warm-50 transition-colors">
          <Bookmark className="h-4 w-4" /> Bookmarks (7)
        </button>
        <button className="flex-1 flex items-center gap-2 p-3 rounded-lg border border-border bg-white text-sm text-navy-600 hover:bg-warm-50 transition-colors">
          <Save className="h-4 w-4" text-navy-600 /> Notes (2)
        </button>
      </div>
    </div>
  );
}

function HistoryTab() {
  return (
    <div className="bg-white rounded-xl border border-border p-6 shadow-sm">
      <h2 className="text-xl font-serif font-bold text-navy-900 mb-6">Learning History</h2>
      <div className="space-y-3">
        <HistoryRow title="Completed: Neural Networks" type="lesson" time="2 hours ago" />
        <HistoryRow title="Completed: Algebra Quiz" type="test" score="78%" time="5 hours ago" />
        <HistoryRow title="Started: Logic Challenge" type="challenge" time="1 day ago" />
        <HistoryRow title="Completed: Python Basics" type="lesson" time="2 days ago" />
      </div>
    </div>
  );
}

function SettingsTab() {
  return (
    <div className="bg-white rounded-xl border border-border p-6 shadow-sm">
      <h2 className="text-xl font-serif font-bold text-navy-900 mb-6">Settings</h2>
      <div className="space-y-4">
        <SettingItem
          label="Daily Study Duration"
          value="2 hours"
          description="Your daily study time goal"
        />
        <SettingItem
          label="Teaching Mode"
          value="Beginner"
          description="AI Teacher explanation style"
        />
        <SettingItem
          label="Theme"
          value="Light"
          description="Application appearance"
        />
        <SettingItem
          label="Notifications"
          value="On"
          description="Daily study reminders"
        />
        <SettingItem
          label="Timezone"
          value="Asia/Kolkata"
          description="Your local timezone"
        />
      </div>
      <div className="mt-8 pt-6 border-t border-border">
        <button className="w-full py-3 rounded-lg border border-border bg-white text-sm font-medium text-navy-600 hover:bg-warm-100 transition-colors">
          <Bell className="h-4 w-4 mr-2" /> Notification Preferences
        </button>
        <button className="w-full py-3 rounded-lg border border-border bg-white text-sm font-medium text-navy-600 hover:bg-warm-100 transition-colors mt-2">
          <Save className="h-4 w-4 mr-2" /> Export Data
        </button>
        <button className="w-full py-3 rounded-lg border border-border bg-white text-sm font-medium text-red-600 hover:bg-red-50 transition-colors mt-2">
          <Settings className="h-4 w-4 mr-2" /> Privacy & Security
        </button>
      </div>
    </div>
  );
}

function HistoryRow({ title, type, time, score }: { title: string; type: string; time: string; score?: string }) {
  const typeConfig: Record<string, string> = {
    lesson: 'text-blue-600',
    test: 'text-violet-600',
    challenge: 'text-orange-600',
  };
  return (
    <div className="flex items-center gap-3 p-3 rounded-lg border border-transparent hover:bg-warm-50 transition-colors">
      <span className={`text-xs font-medium ${typeConfig[type]}`}>{type}</span>
      <p className="text-sm text-navy-900">{title}</p>
      <p className="text-xs text-navy-500">{time}</p>
      {score && <span className="text-sm font-bold text-navy-900">{score}</span>}
    </div>
  );
}

function SettingItem({ label, value, description }: { label: string; value: string; description: string }) {
  return (
    <div className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-warm-50 transition-colors cursor-pointer">
      <div>
        <p className="text-sm font-medium text-navy-900">{label}</p>
        <p className="text-xs text-navy-500">{description}</p>
      </div>
      <span className="text-sm text-navy-600">{value}</span>
    </div>
  );
}


