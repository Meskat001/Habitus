import React, { useState } from 'react';
import { format, subDays } from 'date-fns';
import { useStore } from '../store/useStore';
import { Card, Button, StatCard, MoodSelector, ProgressBar, Badge } from '../components/ui';

const GREETINGS = {
  morning: ['Good morning', 'Rise and conquer', 'Morning, researcher', 'The lab awaits'],
  afternoon: ['Good afternoon', 'Keep the momentum', 'Deep work time', 'You are focused'],
  evening: ['Good evening', 'Reflect and recharge', 'Wind down well', 'Review your wins'],
};

const getGreeting = (name: string) => {
  const hour = new Date().getHours();
  let pool: string[];
  if (hour < 12) pool = GREETINGS.morning;
  else if (hour < 17) pool = GREETINGS.afternoon;
  else pool = GREETINGS.evening;
  const base = pool[Math.floor(Math.random() * pool.length)];
  return name ? `${base}, ${name}` : base;
};

const PROMPTS = [
  "What is the single most important physics concept I want to understand today?",
  "What does a 'great research day' look like for my current project?",
  "Which habit, if done today, will build the most momentum?",
  "What confusion from yesterday am I going to resolve today?",
  "What would I regret NOT doing today on my research or study?",
];

export const TodayPage: React.FC = () => {
  const {
    profile, tasks, habits, goals, studySessions, focusSessions,
    todayState, setMood, addWater, removeWater, addTask, toggleTask,
  } = useStore();

  const today = format(new Date(), 'yyyy-MM-dd');
  const [newTask, setNewTask] = useState('');
  const [prompt] = useState(() => PROMPTS[Math.floor(Math.random() * PROMPTS.length)]);
  const [greeting] = useState(() => getGreeting(profile.name));

  // Today's tasks
  const todayTasks = tasks.filter(t => t.date === today);
  const completedToday = todayTasks.filter(t => t.completed);
  const mustWin = todayTasks.find(t => t.isMustWin && !t.completed);
  const top3 = todayTasks.filter(t => t.isTopPriority).slice(0, 3);
  const taskCompletion = todayTasks.length > 0
    ? Math.round((completedToday.length / todayTasks.length) * 100)
    : 0;

  // Habits
  const activeHabits = habits.filter(h => !h.isArchived);
  const completedHabits = activeHabits.filter(h => h.completions[today]);
  const habitPct = activeHabits.length > 0
    ? Math.round((completedHabits.length / activeHabits.length) * 100)
    : 0;

  // Study minutes today
  const todayStudyMinutes = studySessions
    .filter(s => s.date === today)
    .reduce((acc, s) => acc + s.durationMinutes, 0);
  const todayFocusMinutes = focusSessions
    .filter(s => s.date === today && s.completed)
    .reduce((acc, s) => acc + s.durationMinutes, 0);
  const studyPct = Math.min(100, Math.round((todayStudyMinutes / profile.dailyStudyTargetMinutes) * 100));
  const deepWorkPct = Math.min(100, Math.round((todayFocusMinutes / profile.dailyDeepWorkTargetMinutes) * 100));

  // Streak calculation
  const computeStreak = () => {
    let streak = 0;
    let d = new Date();
    for (let i = 0; i < 365; i++) {
      const ds = format(d, 'yyyy-MM-dd');
      const dayHabits = activeHabits.filter(h => h.completions[ds]);
      if (dayHabits.length > 0 || ds === today) { streak++; d = subDays(d, 1); }
      else break;
    }
    return streak;
  };

  const streak = computeStreak();

  // Daily score
  const dailyScore = Math.round((habitPct * 0.3) + (taskCompletion * 0.3) + (studyPct * 0.2) + (deepWorkPct * 0.2));

  // Water


  // Mini heatmap (last 7 weeks)
  const heatmapData = Array.from({ length: 49 }, (_, i) => {
    const d = subDays(new Date(), 48 - i);
    const ds = format(d, 'yyyy-MM-dd');
    const dayCompleted = activeHabits.filter(h => h.completions[ds]).length;
    const dayTotal = activeHabits.length;
    const intensity = dayTotal > 0 ? dayCompleted / dayTotal : 0;
    return { date: ds, intensity };
  });

  // Attention needed
  const overdueTasks = tasks.filter(t => !t.completed && t.date < today);
  const pausedGoals = goals.filter(g => g.status === 'paused');
  const lowProgressGoals = goals.filter(g => g.status === 'active' && g.progress < 20);

  // Quick add task
  const handleAddTask = () => {
    if (!newTask.trim()) return;
    addTask({
      title: newTask, category: 'study', priority: 'medium',
      completed: false, date: today, isTopPriority: false, isMustWin: false, tags: [],
    });
    setNewTask('');
  };

  const scoreColor = dailyScore >= 80 ? '#10b981' : dailyScore >= 60 ? '#f59e0b' : '#f43f5e';

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1300, margin: '0 auto', animation: 'fadeIn 0.4s ease' }}>
      {/* Ambient background glow */}
      <div style={{
        position: 'fixed', top: 0, right: 0, width: 600, height: 400,
        background: 'radial-gradient(ellipse at 80% 20%, rgba(124,58,237,0.07) 0%, transparent 70%)',
        pointerEvents: 'none', zIndex: 0,
      }} />
      {/* Header */}
      <div style={{ marginBottom: 32, position: 'relative', zIndex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 8 }}>
          <div>
            <h1 style={{
              margin: 0, fontSize: 28, fontWeight: 700,
              fontFamily: 'var(--font-display)',
              background: 'linear-gradient(135deg, #a78bfa, #22d3ee)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}>{greeting} 👋</h1>
            <p style={{ margin: '6px 0 0', color: '#475569', fontSize: 14 }}>
              {format(new Date(), 'EEEE, MMMM d, yyyy')}
              &nbsp;·&nbsp;
              <span style={{ color: '#6d28d9' }}>Week {format(new Date(), 'w')}</span>
            </p>
          </div>
          <div style={{
            textAlign: 'right',
            padding: '12px 20px',
            background: 'rgba(124,58,237,0.08)',
            borderRadius: 14,
            border: '1px solid rgba(124,58,237,0.2)',
          }}>
            <div style={{ fontSize: 32, fontWeight: 800, color: scoreColor, fontFamily: 'var(--font-display)', lineHeight: 1 }}>
              {dailyScore}
            </div>
            <div style={{ fontSize: 11, color: '#64748b', marginTop: 2, fontWeight: 600 }}>DAILY SCORE</div>
          </div>
        </div>

        {/* Daily prompt */}
        <div style={{
          padding: '14px 18px',
          background: 'rgba(6,182,212,0.06)',
          border: '1px solid rgba(6,182,212,0.15)',
          borderRadius: 12, marginTop: 16,
          borderLeft: '3px solid #06b6d4',
        }}>
          <div style={{ fontSize: 11, color: '#06b6d4', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
            Today's Focus Prompt
          </div>
          <div style={{ fontSize: 13, color: '#94a3b8', fontStyle: 'italic' }}>"{prompt}"</div>
        </div>
      </div>

      {/* Top Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 24 }}>
        <StatCard
          label="Day Streak" value={`${streak}🔥`} sub="consecutive days"
          color="#f59e0b" gradient="linear-gradient(135deg, rgba(245,158,11,0.12) 0%, rgba(17,24,39,0.8) 100%)"
        />
        <StatCard
          label="Habits Done" value={`${completedHabits.length}/${activeHabits.length}`} sub={`${habitPct}% complete`}
          color="#10b981" gradient="linear-gradient(135deg, rgba(16,185,129,0.12) 0%, rgba(17,24,39,0.8) 100%)"
        />
        <StatCard
          label="Study Time" value={`${Math.floor(todayStudyMinutes / 60)}h ${todayStudyMinutes % 60}m`}
          sub={`Target: ${Math.floor(profile.dailyStudyTargetMinutes / 60)}h`}
          color="#7c3aed"
        />
        <StatCard
          label="Deep Work" value={`${Math.floor(todayFocusMinutes / 60)}h ${todayFocusMinutes % 60}m`}
          sub={`Target: ${Math.floor(profile.dailyDeepWorkTargetMinutes / 60)}h`}
          color="#06b6d4"
        />
      </div>

      {/* Main Content Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginBottom: 18 }}>
        {/* Must-Win Task */}
        <Card glow="violet" style={{ gridColumn: mustWin ? '1' : '1' }}>
          <div style={{ fontSize: 11, color: '#7c3aed', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>
            ⚡ Must-Win Task
          </div>
          {mustWin ? (
            <div style={{
              padding: '14px 16px',
              background: 'rgba(124,58,237,0.08)',
              border: '1px solid rgba(124,58,237,0.2)',
              borderRadius: 12,
            }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: '#e2e8f0', marginBottom: 6 }}>{mustWin.title}</div>
              {mustWin.estimatedMinutes && (
                <div style={{ fontSize: 12, color: '#64748b' }}>~{mustWin.estimatedMinutes} min · {mustWin.category}</div>
              )}
              <Button
                size="sm"
                onClick={() => toggleTask(mustWin.id)}
                style={{ marginTop: 10 }}
                variant="primary"
              >
                Mark Complete ✓
              </Button>
            </div>
          ) : (
            <div style={{ fontSize: 13, color: '#374151', fontStyle: 'italic', padding: '12px 0' }}>
              No must-win task for today. Set one in the Planner.
            </div>
          )}
        </Card>

        {/* Top Priorities */}
        <Card>
          <div style={{ fontSize: 11, color: '#06b6d4', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>
            🎯 Top 3 Priorities
          </div>
          {top3.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {top3.map((t, i) => (
                <div key={t.id} style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '10px 12px',
                  background: t.completed ? 'rgba(16,185,129,0.08)' : 'rgba(255,255,255,0.04)',
                  borderRadius: 10, border: `1px solid ${t.completed ? 'rgba(16,185,129,0.2)' : 'rgba(255,255,255,0.06)'}`,
                  cursor: 'pointer', transition: 'all 0.2s',
                }} onClick={() => toggleTask(t.id)}>
                  <div style={{
                    width: 22, height: 22, borderRadius: 6, flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: t.completed ? 'linear-gradient(135deg, #10b981, #34d399)' : 'rgba(255,255,255,0.06)',
                    border: t.completed ? 'none' : '1px solid rgba(255,255,255,0.1)',
                    fontSize: 12, color: '#fff',
                  }}>
                    {t.completed ? '✓' : i + 1}
                  </div>
                  <span style={{
                    fontSize: 13, fontWeight: 500,
                    color: t.completed ? '#10b981' : '#e2e8f0',
                    textDecoration: t.completed ? 'line-through' : 'none',
                    flex: 1,
                  }}>{t.title}</span>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ fontSize: 13, color: '#374151', fontStyle: 'italic' }}>
              No top priorities set. Go to Planner to add some.
            </div>
          )}
        </Card>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 18, marginBottom: 18 }}>
        {/* Progress Overview */}
        <Card>
          <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 16 }}>
            📊 Today's Progress
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: 12, color: '#64748b' }}>🔥 Habits</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#10b981' }}>{completedHabits.length}/{activeHabits.length}</span>
              </div>
              <ProgressBar value={habitPct} color="#10b981" height={6} glow />
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: 12, color: '#64748b' }}>✅ Tasks</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#7c3aed' }}>{completedToday.length}/{todayTasks.length}</span>
              </div>
              <ProgressBar value={taskCompletion} color="#7c3aed" height={6} glow />
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: 12, color: '#64748b' }}>⚛️ Study Target</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#a78bfa' }}>{Math.floor(todayStudyMinutes / 60)}h / {Math.floor(profile.dailyStudyTargetMinutes / 60)}h</span>
              </div>
              <ProgressBar value={studyPct} color="#7c3aed" height={6} glow />
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: 12, color: '#64748b' }}>🎯 Deep Work</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#06b6d4' }}>{Math.floor(todayFocusMinutes / 60)}h / {Math.floor(profile.dailyDeepWorkTargetMinutes / 60)}h</span>
              </div>
              <ProgressBar value={deepWorkPct} color="#06b6d4" height={6} glow />
            </div>
          </div>
        </Card>

        {/* Mood + Water + Quick Wins */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Mood */}
          <Card style={{ padding: '16px' }}>
            <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>
              How are you feeling?
            </div>
            <MoodSelector value={todayState.mood} onChange={(v) => setMood(v as 1|2|3|4|5)} />
          </Card>

          {/* Water */}
          <Card style={{ padding: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ fontSize: 11, color: '#06b6d4', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                💧 Hydration
              </div>
              <span style={{ fontSize: 12, color: '#94a3b8' }}>{todayState.waterGlasses}/{profile.waterTargetGlasses}</span>
            </div>
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 10 }}>
              {Array.from({ length: profile.waterTargetGlasses }, (_, i) => (
                <div key={i} style={{
                  width: 26, height: 26, borderRadius: 6,
                  background: i < todayState.waterGlasses
                    ? 'linear-gradient(135deg, #06b6d4, #0891b2)'
                    : 'rgba(6,182,212,0.08)',
                  border: `1px solid ${i < todayState.waterGlasses ? 'rgba(6,182,212,0.4)' : 'rgba(6,182,212,0.12)'}`,
                  transition: 'all 0.3s',
                  fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {i < todayState.waterGlasses ? '💧' : ''}
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <Button size="sm" variant="secondary" onClick={addWater} style={{ flex: 1, justifyContent: 'center', fontSize: 11 }}>+ Glass</Button>
              <Button size="sm" variant="ghost" onClick={removeWater} style={{ justifyContent: 'center', fontSize: 11 }}>−</Button>
            </div>
          </Card>
        </div>
      </div>

      {/* Quick Add + Mini Heatmap + Attention */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 18, marginBottom: 18 }}>
        {/* Quick Add Task */}
        <Card>
          <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>
            ⚡ Quick Add Task
          </div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
            <input
              placeholder="Add a task for today..."
              value={newTask}
              onChange={e => setNewTask(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleAddTask(); }}
              style={{ flex: 1 }}
            />
            <Button onClick={handleAddTask} size="sm">Add</Button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 200, overflowY: 'auto' }}>
            {todayTasks.slice(0, 6).map(t => (
              <div key={t.id} style={{
                display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px',
                background: 'rgba(255,255,255,0.03)', borderRadius: 8,
                cursor: 'pointer', opacity: t.completed ? 0.5 : 1,
              }} onClick={() => toggleTask(t.id)}>
                <div style={{
                  width: 16, height: 16, borderRadius: 4,
                  background: t.completed ? 'linear-gradient(135deg, #10b981, #34d399)' : 'transparent',
                  border: t.completed ? 'none' : '1px solid rgba(255,255,255,0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0, fontSize: 10, color: '#fff',
                }}>
                  {t.completed ? '✓' : ''}
                </div>
                <span style={{
                  fontSize: 12, color: t.completed ? '#475569' : '#cbd5e1',
                  textDecoration: t.completed ? 'line-through' : 'none', flex: 1,
                }}>{t.title}</span>
                {t.category && (
                  <span style={{ fontSize: 10, color: '#374151', background: 'rgba(255,255,255,0.04)', padding: '1px 5px', borderRadius: 4 }}>
                    {t.category}
                  </span>
                )}
              </div>
            ))}
          </div>
        </Card>

        {/* Mini Heatmap */}
        <Card>
          <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>
            📈 Consistency Heatmap
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 3 }}>
            {heatmapData.map((d, i) => {
              const intensity = d.intensity;
              const color = intensity === 0
                ? 'rgba(255,255,255,0.05)'
                : intensity < 0.33
                  ? 'rgba(124,58,237,0.25)'
                  : intensity < 0.67
                    ? 'rgba(124,58,237,0.55)'
                    : '#7c3aed';
              return (
                <div
                  key={i}
                  title={`${d.date}: ${Math.round(intensity * 100)}% habits`}
                  style={{
                    width: '100%', aspectRatio: '1',
                    borderRadius: 3,
                    background: color,
                    transition: 'transform 0.15s',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.transform = 'scale(1.3)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = 'scale(1)'; }}
                />
              );
            })}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
            <span style={{ fontSize: 11, color: '#374151' }}>7 weeks ago</span>
            <span style={{ fontSize: 11, color: '#374151' }}>Today</span>
          </div>
        </Card>
      </div>

      {/* Attention Needed + Next Best Action */}
      {(overdueTasks.length > 0 || pausedGoals.length > 0 || lowProgressGoals.length > 0) && (
        <Card style={{ marginBottom: 18, borderColor: 'rgba(244,63,94,0.2)', boxShadow: '0 0 20px rgba(244,63,94,0.08)' }}>
          <div style={{ fontSize: 11, color: '#f43f5e', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>
            ⚠️ Needs Attention
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {overdueTasks.slice(0, 3).map(t => (
              <Badge key={t.id} color="rose">⏰ {t.title}</Badge>
            ))}
            {lowProgressGoals.slice(0, 2).map(g => (
              <Badge key={g.id} color="rose">🎯 {g.title} — {g.progress}% only</Badge>
            ))}
            {pausedGoals.slice(0, 2).map(g => (
              <Badge key={g.id} color="gold">⏸ Goal paused: {g.title}</Badge>
            ))}
          </div>
        </Card>
      )}

      {/* Next Best Action */}
      <Card gradient style={{ borderColor: 'rgba(245,158,11,0.2)', boxShadow: '0 0 20px rgba(245,158,11,0.08)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 12,
            background: 'linear-gradient(135deg, rgba(245,158,11,0.3), rgba(251,191,36,0.2))',
            border: '1px solid rgba(245,158,11,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 20, flexShrink: 0,
          }}>💡</div>
          <div>
            <div style={{ fontSize: 11, color: '#f59e0b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Next Best Action
            </div>
            <div style={{ fontSize: 14, color: '#e2e8f0', marginTop: 4, fontWeight: 500 }}>
              {dailyScore < 30
                ? "Start with your most important habit right now — momentum builds on momentum."
                : dailyScore < 60
                  ? "You're making progress. Block 90 minutes for your most critical study or research task."
                  : dailyScore < 80
                    ? "Great work so far. Push into deep work mode for your research project — you're on a roll."
                    : "Outstanding day! Spend 15 min writing a concept note to solidify what you've learned."}
            </div>
          </div>
          <Button
            variant="gold"
            size="sm"
            style={{ flexShrink: 0 }}
            onClick={() => useStore.getState().setPage('focus')}
          >
            Start Focus
          </Button>
        </div>
      </Card>
    </div>
  );
};
