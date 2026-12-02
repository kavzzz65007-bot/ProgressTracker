import React from 'react';
import {
  Bot,
  Calendar,
  CheckSquare,
  Code2,
  FileText,
  Flame,
  GitBranch,
  LayoutDashboard,
  Linkedin,
  LogOut,
  Settings,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { NavPageId } from '../../types';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const NAV_ITEMS: Array<{
  id: NavPageId;
  label: string;
  icon: React.FC<{ className?: string }>;
  badge?: string;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'calendar', label: 'My Calendar', icon: Calendar },
  { id: 'checklist', label: 'Daily Checklist', icon: CheckSquare },
  { id: 'habits', label: 'Habit Tracker', icon: Flame },
  { id: 'leetcode', label: 'LeetCode Tracker', icon: Code2 },
  { id: 'github', label: 'GitHub Tracker', icon: GitBranch },
  { id: 'linkedin', label: 'LinkedIn Tracker', icon: Linkedin },
  { id: 'resume', label: 'Resume Analyzer', icon: FileText },
  { id: 'assistant', label: 'AI Assistant', icon: Bot, badge: 'DEMO' },
  { id: 'goals', label: 'My Goals', icon: Target },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const { workspace, activePage, setActivePage, logout } = useApp();

  if (!workspace) return null;

  const handleNav = (id: NavPageId) => {
    setActivePage(id);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 w-64">
      {/* Brand */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
        <button
          type="button"
          onClick={() => handleNav('dashboard')}
          className="flex items-center gap-2.5 text-left"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <p className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white leading-none">
              2027 Hub
            </p>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mt-1">
              Phase 1 SaaS
            </p>
          </div>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Close navigation menu"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* User profile badge */}
      <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => handleNav('settings')}
          className="w-full flex items-center gap-3 p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left"
        >
          <div
            className={`w-9 h-9 rounded-xl bg-gradient-to-br ${workspace.profile.accentGradient} text-white font-bold text-xs flex items-center justify-center shrink-0`}
          >
            {workspace.profile.avatarInitials}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
              {workspace.profile.displayName}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {workspace.profile.roleTitle}
            </p>
          </div>
        </button>
      </div>

      {/* 11 Nav links + Logout (12th item) */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              data-testid={`nav-${item.id}`}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                active
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-slate-400 dark:text-slate-500'}`} />
                <span>{item.label}</span>
              </span>
              {item.badge && (
                <span
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Logout (Menu item #12) */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => void logout()}
          data-testid="nav-logout"
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:block shrink-0">{navContent}</aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{navContent}</div>
        </div>
      )}
    </>
  );
};
