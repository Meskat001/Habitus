import React from 'react';
import { useStore } from './store/useStore';
import { Sidebar } from './components/Sidebar';
import { Onboarding } from './components/Onboarding';
import { TodayPage } from './pages/Today';
import { PlannerPage } from './pages/Planner';
import { HabitsPage } from './pages/Habits';
import { GoalsPage } from './pages/Goals';
import { JournalPage } from './pages/Journal';
import { ResearchPage } from './pages/Research';
import { LibraryPage } from './pages/Library';
import { WeeklyReviewPage } from './pages/WeeklyReview';
import { AnalyticsPage } from './pages/Analytics';
import { FocusModePage } from './pages/FocusMode';
import { SettingsPage } from './pages/Settings';

const PAGE_COMPONENTS: Record<string, React.FC> = {
  today: TodayPage,
  planner: PlannerPage,
  habits: HabitsPage,
  goals: GoalsPage,
  journal: JournalPage,
  research: ResearchPage,
  library: LibraryPage,
  weekly: WeeklyReviewPage,
  analytics: AnalyticsPage,
  focus: FocusModePage,
  settings: SettingsPage,
};

export default function App() {
  const { isOnboarding, currentPage, sidebarCollapsed } = useStore();

  if (isOnboarding) {
    return <Onboarding />;
  }

  const PageComponent = PAGE_COMPONENTS[currentPage] || TodayPage;
  const sidebarWidth = sidebarCollapsed ? 64 : 220;

  return (
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      background: 'radial-gradient(ellipse at 20% 10%, rgba(124,58,237,0.06) 0%, transparent 40%), radial-gradient(ellipse at 80% 90%, rgba(6,182,212,0.04) 0%, transparent 40%), #080b14',
    }}>
      <Sidebar />

      {/* Main Content */}
      <main style={{
        marginLeft: sidebarWidth,
        flex: 1,
        minHeight: '100vh',
        transition: 'margin-left 0.3s cubic-bezier(0.4,0,0.2,1)',
        overflow: 'auto',
      }}>
        {/* Top bar */}
        <div style={{
          position: 'sticky', top: 0, zIndex: 40,
          padding: '0 32px',
          height: 52,
          background: 'rgba(8,11,20,0.92)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(255,255,255,0.04)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 14, color: '#374151', fontWeight: 500, fontFamily: 'var(--font-display)' }}>
              {currentPage.charAt(0).toUpperCase() + currentPage.replace(/_/g, ' ').slice(1)}
            </span>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {/* Quick navigation shortcuts */}
            {[
              { page: 'focus', icon: '🎯', label: 'Focus' },
              { page: 'research', icon: '⚗️', label: 'Research' },
              { page: 'journal', icon: '📖', label: 'Journal' },
            ].map(item => (
              <button
                key={item.page}
                onClick={() => useStore.getState().setPage(item.page)}
                style={{
                  background: currentPage === item.page ? 'rgba(124,58,237,0.15)' : 'transparent',
                  border: `1px solid ${currentPage === item.page ? 'rgba(124,58,237,0.3)' : 'transparent'}`,
                  borderRadius: 7, padding: '5px 10px', cursor: 'pointer',
                  fontSize: 12, color: currentPage === item.page ? '#a78bfa' : '#475569',
                  fontFamily: 'var(--font-body)', fontWeight: 500,
                  display: 'flex', alignItems: 'center', gap: 5,
                  transition: 'all 0.2s',
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.04)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = currentPage === item.page ? 'rgba(124,58,237,0.15)' : 'transparent'; }}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Page content */}
        <div style={{ minHeight: 'calc(100vh - 52px)' }}>
          <PageComponent />
        </div>
      </main>
    </div>
  );
}
