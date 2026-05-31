import React, { useMemo } from 'react';
import { format, subDays } from 'date-fns';
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { useStore } from '../store/useStore';
import { Card, StatCard } from '../components/ui';

const CHART_COLORS = ['#7c3aed', '#06b6d4', '#10b981', '#f59e0b', '#f43f5e', '#ec4899', '#818cf8'];

const CustomTooltip: React.FC<any> = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'rgba(15,23,42,0.95)', border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: 10, padding: '10px 14px', fontSize: 12, color: '#94a3b8',
    }}>
      <div style={{ fontWeight: 600, color: '#f1f5f9', marginBottom: 4 }}>{label}</div>
      {payload.map((p: any, i: number) => (
        <div key={i} style={{ color: p.color }}>
          {p.name}: <strong>{p.value}</strong>
        </div>
      ))}
    </div>
  );
};

export const AnalyticsPage: React.FC = () => {
  const { tasks, habits, studySessions, focusSessions, journalEntries } = useStore();

  const today = new Date();

  // 30-day productivity data
  const thirtyDayData = useMemo(() => {
    return Array.from({ length: 30 }, (_, i) => {
      const date = format(subDays(today, 29 - i), 'yyyy-MM-dd');
      const label = format(new Date(date + 'T00:00:00'), 'MMM d');
      const dayTasks = tasks.filter(t => t.date === date);
      const completed = dayTasks.filter(t => t.completed).length;
      const total = dayTasks.length;
      const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
      const activeHabits = habits.filter(h => !h.isArchived);
      const doneHabits = activeHabits.filter(h => h.completions[date]).length;
      const habitPct = activeHabits.length > 0 ? Math.round((doneHabits / activeHabits.length) * 100) : 0;
      const studyMins = studySessions.filter(s => s.date === date).reduce((a, s) => a + s.durationMinutes, 0);
      const focusMins = focusSessions.filter(s => s.date === date && s.completed).reduce((a, s) => a + s.durationMinutes, 0);
      const entry = journalEntries.find(j => j.date === date && j.type === 'daily');
      const mood = entry?.mood || 0;
      const score = Math.round((completionRate * 0.3) + (habitPct * 0.3) + (Math.min(100, studyMins / 3) * 0.2) + (Math.min(100, focusMins / 2.4) * 0.2));
      return { date, label, completionRate, habitPct, studyMins, focusMins, mood, score };
    });
  }, [tasks, habits, studySessions, focusSessions, journalEntries]);

  // Subject breakdown (all time)
  const subjectData = useMemo(() => {
    const totals: Record<string, number> = {};
    studySessions.forEach(s => {
      totals[s.subject] = (totals[s.subject] || 0) + s.durationMinutes;
    });
    return Object.entries(totals)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([subject, mins]) => ({ subject: subject.slice(0, 16), mins, hours: +(mins / 60).toFixed(1) }));
  }, [studySessions]);

  // 7-day habit completion
  const habitWeekData = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const date = format(subDays(today, 6 - i), 'yyyy-MM-dd');
      const label = format(new Date(date + 'T00:00:00'), 'EEE');
      const activeHabits = habits.filter(h => !h.isArchived);
      const done = activeHabits.filter(h => h.completions[date]).length;
      return { label, done, total: activeHabits.length, pct: activeHabits.length > 0 ? Math.round((done / activeHabits.length) * 100) : 0 };
    });
  }, [habits]);

  // Task category breakdown (last 30 days)
  const categoryData = useMemo(() => {
    const cats: Record<string, number> = {};
    const cutoff = format(subDays(today, 30), 'yyyy-MM-dd');
    tasks.filter(t => t.date >= cutoff && t.completed).forEach(t => {
      cats[t.category] = (cats[t.category] || 0) + 1;
    });
    return Object.entries(cats).map(([name, value]) => ({ name, value }));
  }, [tasks]);

  // Heatmap (365 days)
  const heatmapData = useMemo(() => {
    const activeHabits = habits.filter(h => !h.isArchived);
    return Array.from({ length: 365 }, (_, i) => {
      const date = format(subDays(today, 364 - i), 'yyyy-MM-dd');
      const done = activeHabits.filter(h => h.completions[date]).length;
      const intensity = activeHabits.length > 0 ? done / activeHabits.length : 0;
      return { date, intensity };
    });
  }, [habits]);

  // Overall stats
  const totalStudyHours = Math.round(studySessions.reduce((a, s) => a + s.durationMinutes, 0) / 60);
  const totalFocusHours = Math.round(focusSessions.filter(s => s.completed).reduce((a, s) => a + s.durationMinutes, 0) / 60);
  const completedTasksCount = tasks.filter(t => t.completed).length;
  const avgDailyScore = thirtyDayData.length > 0
    ? Math.round(thirtyDayData.reduce((a, d) => a + d.score, 0) / thirtyDayData.length)
    : 0;

  // Insights
  const bestDayScore = thirtyDayData.reduce((best, d) => d.score > best.score ? d : best, thirtyDayData[0] || { score: 0, label: 'N/A' });
  const avgStudyPerDay = thirtyDayData.length > 0
    ? Math.round(thirtyDayData.reduce((a, d) => a + d.studyMins, 0) / 30)
    : 0;

  const insights = [
    `Your average daily score over 30 days is ${avgDailyScore}/100.`,
    subjectData[0] ? `Your most-studied subject is ${subjectData[0].subject} (${subjectData[0].hours}h total).` : null,
    `Best recent day: ${bestDayScore.label} with a score of ${bestDayScore.score}.`,
    `You average ${avgStudyPerDay}min of study per day.`,
    journalEntries.length > 0 ? `You have ${journalEntries.length} journal entries — great reflection habit.` : 'Start journaling to track your mental patterns.',
    focusSessions.length > 5 ? `${totalFocusHours}h of tracked deep work. Consistency is building.` : 'Log more focus sessions to see deep work trends.',
  ].filter(Boolean) as string[];

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1300, margin: '0 auto', animation: 'fadeIn 0.4s ease' }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{
          margin: 0, fontSize: 24, fontWeight: 700, fontFamily: 'var(--font-display)',
          background: 'linear-gradient(135deg, #f59e0b, #7c3aed)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>Analytics</h1>
        <p style={{ margin: '4px 0 0', color: '#475569', fontSize: 13 }}>
          Data-driven insights into your performance, consistency, and growth.
        </p>
      </div>

      {/* Key Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 24 }}>
        <StatCard label="Total Study Hours" value={`${totalStudyHours}h`} color="#7c3aed" icon="📚" trend="up" />
        <StatCard label="Total Deep Work" value={`${totalFocusHours}h`} color="#06b6d4" icon="🎯" trend="up" />
        <StatCard label="Tasks Completed" value={completedTasksCount} color="#10b981" icon="✅" />
        <StatCard label="Avg Daily Score" value={`${avgDailyScore}`} color="#f59e0b" icon="📈" />
      </div>

      {/* 30-Day Productivity Score */}
      <Card style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0', marginBottom: 16, fontFamily: 'var(--font-display)' }}>
          📈 30-Day Daily Score Trend
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={thirtyDayData}>
            <defs>
              <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#7c3aed" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#475569' }} interval={4} />
            <YAxis tick={{ fontSize: 10, fill: '#475569' }} domain={[0, 100]} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="score" stroke="#7c3aed" fill="url(#scoreGrad)" strokeWidth={2} name="Score" />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        {/* Study Time Trend */}
        <Card>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0', marginBottom: 16, fontFamily: 'var(--font-display)' }}>
            ⚛️ Daily Study Minutes (30 Days)
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={thirtyDayData.slice(-14)}>
              <CartesianGrid stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#475569' }} />
              <YAxis tick={{ fontSize: 10, fill: '#475569' }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="studyMins" fill="#7c3aed" radius={[4,4,0,0]} name="Study (min)" opacity={0.85} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Habit Completion */}
        <Card>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0', marginBottom: 16, fontFamily: 'var(--font-display)' }}>
            🔥 7-Day Habit Completion
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={habitWeekData}>
              <CartesianGrid stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#475569' }} />
              <YAxis tick={{ fontSize: 11, fill: '#475569' }} domain={[0, 100]} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="pct" fill="#10b981" radius={[4,4,0,0]} name="Habits %" opacity={0.85} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Subject Breakdown */}
        <Card>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0', marginBottom: 16, fontFamily: 'var(--font-display)' }}>
            📊 Study Hours by Subject
          </div>
          {subjectData.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={subjectData} layout="vertical">
                <CartesianGrid stroke="rgba(255,255,255,0.04)" />
                <XAxis type="number" tick={{ fontSize: 10, fill: '#475569' }} />
                <YAxis type="category" dataKey="subject" tick={{ fontSize: 10, fill: '#94a3b8' }} width={100} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="hours" fill="#06b6d4" radius={[0,4,4,0]} name="Hours" opacity={0.85} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px', color: '#374151', fontSize: 13 }}>
              Log study sessions to see subject breakdown
            </div>
          )}
        </Card>

        {/* Task Category Pie */}
        <Card>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0', marginBottom: 16, fontFamily: 'var(--font-display)' }}>
            ✅ Completed Tasks by Category (30 Days)
          </div>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie
                  data={categoryData} dataKey="value" nameKey="name"
                  cx="50%" cy="50%" outerRadius={70} innerRadius={40}
                  paddingAngle={3}
                >
                  {categoryData.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} opacity={0.85} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend formatter={(v) => <span style={{ fontSize: 11, color: '#94a3b8' }}>{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px', color: '#374151', fontSize: 13 }}>
              Complete tasks to see category distribution
            </div>
          )}
        </Card>
      </div>

      {/* Mood Trend */}
      <Card style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0', marginBottom: 16, fontFamily: 'var(--font-display)' }}>
          😊 30-Day Mood Trend
        </div>
        <ResponsiveContainer width="100%" height={140}>
          <LineChart data={thirtyDayData.filter(d => d.mood > 0)}>
            <CartesianGrid stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#475569' }} interval={4} />
            <YAxis domain={[1, 5]} ticks={[1,2,3,4,5]} tick={{ fontSize: 10, fill: '#475569' }} />
            <Tooltip content={<CustomTooltip />} />
            <Line type="monotone" dataKey="mood" stroke="#ec4899" strokeWidth={2} dot={{ fill: '#ec4899', r: 3 }} name="Mood" />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      {/* 365-day Heatmap */}
      <Card style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0', marginBottom: 16, fontFamily: 'var(--font-display)' }}>
          📅 365-Day Habit Consistency Heatmap
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(52, 1fr)', gap: 2 }}>
          {heatmapData.map((d, i) => {
            const color = d.intensity === 0
              ? 'rgba(255,255,255,0.04)'
              : d.intensity < 0.33
                ? 'rgba(124,58,237,0.25)'
                : d.intensity < 0.67
                  ? 'rgba(124,58,237,0.55)'
                  : '#7c3aed';
            return (
              <div
                key={i}
                title={`${d.date}: ${Math.round(d.intensity * 100)}%`}
                style={{
                  aspectRatio: '1', borderRadius: 2, background: color,
                  cursor: 'pointer', transition: 'transform 0.1s',
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.transform = 'scale(1.5)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = 'scale(1)'; }}
              />
            );
          })}
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 10, justifyContent: 'flex-end' }}>
          <span style={{ fontSize: 11, color: '#374151' }}>Less</span>
          {['rgba(255,255,255,0.04)', 'rgba(124,58,237,0.25)', 'rgba(124,58,237,0.55)', '#7c3aed'].map((c, i) => (
            <div key={i} style={{ width: 12, height: 12, borderRadius: 2, background: c }} />
          ))}
          <span style={{ fontSize: 11, color: '#374151' }}>More</span>
        </div>
      </Card>

      {/* Insights */}
      <Card style={{ background: 'rgba(245,158,11,0.04)', borderColor: 'rgba(245,158,11,0.2)' }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: '#f59e0b', marginBottom: 16, fontFamily: 'var(--font-display)' }}>
          💡 Smart Insights
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {insights.map((insight, i) => (
            <div key={i} style={{
              padding: '12px 14px', background: 'rgba(245,158,11,0.06)',
              border: '1px solid rgba(245,158,11,0.15)', borderRadius: 10,
              fontSize: 13, color: '#94a3b8', lineHeight: 1.5,
            }}>
              <span style={{ color: '#f59e0b' }}>→ </span>{insight}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
