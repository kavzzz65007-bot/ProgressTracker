import React, { useState } from 'react';
import { LoginPage } from './components/auth/LoginPage';
import { ConnectionWarningModal } from './components/common/ConnectionWarningModal';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { AppProvider, useApp } from './context/AppContext';
import { AIAssistantPage } from './pages/AIAssistantPage';
import { CalendarPage } from './pages/CalendarPage';
import { ChecklistPage } from './pages/ChecklistPage';
import { DashboardPage } from './pages/DashboardPage';
import { GitHubPage } from './pages/GitHubPage';
import { GoalsPage } from './pages/GoalsPage';
import { HabitTrackerPage } from './pages/HabitTrackerPage';
import { LeetCodePage } from './pages/LeetCodePage';
import { LinkedInPage } from './pages/LinkedInPage';
import { ResumeAnalyzerPage } from './pages/ResumeAnalyzerPage';
import { SettingsPage } from './pages/SettingsPage';

const AuthenticatedShell: React.FC = () => {
  const { workspace, activePage } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!workspace) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-sm font-semibold text-slate-500">
        Loading isolated 2027 workspace...
      </div>
    );
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'calendar':
        return <CalendarPage />;
      case 'checklist':
        return <ChecklistPage />;
      case 'habits':
        return <HabitTrackerPage />;
      case 'leetcode':
        return <LeetCodePage />;
      case 'github':
        return <GitHubPage />;
      case 'linkedin':
        return <LinkedInPage />;
      case 'resume':
        return <ResumeAnalyzerPage />;
      case 'assistant':
        return <AIAssistantPage />;
      case 'goals':
        return <GoalsPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar onOpenMobileMenu={() => setMobileMenuOpen(true)} />
        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">{renderPage()}</main>
      </div>
      <ConnectionWarningModal />
    </div>
  );
};

const AppContent: React.FC = () => {
  const { activeUserId } = useApp();
  if (!activeUserId) {
    return <LoginPage />;
  }
  return <AuthenticatedShell key={activeUserId} />;
};

export function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
