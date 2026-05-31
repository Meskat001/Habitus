import React from 'react';
import { useStore } from '../store/useStore';
import { format } from 'date-fns';

const navItems = [
  { id: 'today', icon: '⚡', label: 'Today', group: 'main' },
  { id: 'planner', icon: '📋', label: 'Planner', group: 'main' },
  { id: 'habits', icon: '🔥', label: 'Habits', group: 'main' },
  { id: 'goals', icon: '🎯', label: 'Goals', group: 'main' },
  { id: 'journal', icon: '📖', label: 'Journal', group: 'main' },
  { id: 'research', icon: '⚗️', label: 'Research', group: 'research' },
  { id: 'library', icon: '📚', label: 'Library', group: 'research' },
  { id: 'weekly', icon: '🗓️', label: 'Weekly Review', group: 'reflect' },
  { id: 'analytics', icon: '📊', label: 'Analytics', group: 'reflect' },
  { id: 'focus', icon: '🌀', label: 'Focus Mode', group: 'focus' },
  { id: 'settings', icon: '⚙️', label: 'Settings', group: 'system' },
];



export const Sidebar: React.FC = () => {
  const { currentPage, setPage, profile, habits, todayState, sidebarCollapsed, setSidebarCollapsed } = useStore();
  const today = format(new Date(), 'yyyy-MM-dd');

  const completedHabitsToday = habits.filter(h => !h.isArchived && h.completions[today]).length;
  const totalHabitsToday = habits.filter(h => !h.isArchived).length;
  const habitPct = totalHabitsToday > 0 ? Math.round((completedHabitsToday / totalHabitsToday) * 100) : 0;

  return (
    <aside style={{
      width: sidebarCollapsed ? 64 : 220,
      minHeight: '100vh',
      background: 'linear-gradient(180deg, rgba(8,11,20,0.98) 0%, rgba(13,11,30,0.98) 100%)',
      borderRight: '1px solid rgba(124,58,237,0.1)',
      display: 'flex',
      flexDirection: 'column',
      position: 'fixed',
      top: 0, left: 0, bottom: 0,
      zIndex: 50,
      transition: 'width 0.3s cubic-bezier(0.4,0,0.2,1)',
      overflow: 'hidden',
    }}>
      {/* Logo / Header */}
      <div style={{
        padding: sidebarCollapsed ? '20px 16px' : '24px 20px',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
      }}>
        <div style={{
          width: 34, height: 34, borderRadius: 10,
          background: 'linear-gradient(135deg, #7c3aed, #06b6d4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 16, flexShrink: 0,
          boxShadow: '0 0 16px rgba(124,58,237,0.4)',
        }}>⚛</div>
        {!sidebarCollapsed && (
          <div>
            <div style={{
              fontSize: 14, fontWeight: 700, fontFamily: 'var(--font-display)',
              background: 'linear-gradient(135deg, #a78bfa, #22d3ee)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}>Habitus OS</div>
            <div style={{ fontSize: 10, color: '#4b5563', fontWeight: 500, marginTop: 1 }}>
              {profile.name || 'Research Command Center'}
            </div>
          </div>
        )}
      </div>

      {/* Today Summary */}
      {!sidebarCollapsed && (
        <div style={{
          margin: '12px 12px 4px',
          padding: '10px 12px',
          background: 'rgba(124,58,237,0.08)',
          borderRadius: 10,
          border: '1px solid rgba(124,58,237,0.12)',
        }}>
          <div style={{ fontSize: 10, color: '#6d28d9', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            {format(new Date(), 'EEE, MMM d')}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
            <div style={{ fontSize: 11, color: '#94a3b8' }}>Habits</div>
            <div style={{ flex: 1, height: 3, background: 'rgba(255,255,255,0.06)', borderRadius: 3, overflow: 'hidden' }}>
              <div style={{
                height: '100%', width: `${habitPct}%`,
                background: 'linear-gradient(90deg, #7c3aed, #06b6d4)',
                borderRadius: 3, transition: 'width 0.5s',
              }} />
            </div>
            <div style={{ fontSize: 11, color: '#7c3aed', fontWeight: 600 }}>{habitPct}%</div>
          </div>
          {todayState.mood && (
            <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
              Mood: {['', '😔', '😐', '🙂', '😊', '🤩'][todayState.mood]}
            </div>
          )}
        </div>
      )}

      {/* Navigation */}
      <nav style={{ flex: 1, padding: '8px', overflowY: 'auto', overflowX: 'hidden' }}>
        {navItems.map((item, idx) => {
          const prevGroup = idx > 0 ? navItems[idx - 1].group : item.group;
          const showDivider = !sidebarCollapsed && idx > 0 && item.group !== prevGroup;
          return (
            <React.Fragment key={item.id}>
              {showDivider && (
                <div style={{ height: 1, background: 'rgba(255,255,255,0.04)', margin: '6px 8px', borderRadius: 1 }} />
              )}
              <button
                onClick={() => setPage(item.id)}
                className={`sidebar-link ${currentPage === item.id ? 'active' : ''}`}
                title={sidebarCollapsed ? item.label : undefined}
                style={{
                  justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
                  marginBottom: 2,
                  padding: sidebarCollapsed ? '10px' : '10px 14px',
                }}
              >
                <span style={{ fontSize: 16, flexShrink: 0 }}>{item.icon}</span>
                {!sidebarCollapsed && (
                  <span style={{ fontSize: 13 }}>{item.label}</span>
                )}
              </button>
            </React.Fragment>
          );
        })}
      </nav>

      {/* Collapse toggle */}
      <div style={{
        padding: '12px',
        borderTop: '1px solid rgba(255,255,255,0.05)',
      }}>
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          style={{
            width: '100%',
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: 8,
            color: '#475569',
            cursor: 'pointer',
            padding: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
            gap: 8,
            fontSize: 12,
            fontFamily: 'var(--font-body)',
            transition: 'all 0.2s',
          }}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.07)'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.04)'; }}
        >
          <span style={{ fontSize: 14 }}>{sidebarCollapsed ? '→' : '←'}</span>
          {!sidebarCollapsed && <span>Collapse</span>}
        </button>
      </div>
    </aside>
  );
};
