import React, { useState } from 'react';
import { format, startOfWeek, endOfWeek, subDays } from 'date-fns';
import { useStore } from '../store/useStore';
import { Card, Button, Badge, StatCard } from '../components/ui';

export const WeeklyReviewPage: React.FC = () => {
  const {
    tasks, habits, studySessions, focusSessions, journalEntries,
    conceptNotes, contentProjects,
    weeklyReviews, saveWeeklyReview,
  } = useStore();

  const weekStart = format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd');
  const weekEnd = format(endOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd');

  const existingReview = weeklyReviews.find(r => r.weekStart === weekStart);

  const [form, setForm] = useState({
    wentWell: existingReview?.wentWell?.join('\n') || '',
    failed: existingReview?.failed?.join('\n') || '',
    wins: existingReview?.wins?.join('\n') || '',
    lessons: existingReview?.lessons?.join('\n') || '',
    improvements: existingReview?.improvements?.join('\n') || '',
    nextActions: existingReview?.nextActions?.join('\n') || '',
    deeplyUnderstood: existingReview?.deeplyUnderstood || '',
    stillUnclear: existingReview?.stillUnclear || '',
    researchProgressNote: existingReview?.researchProgressNote || '',
  });

  // Calculate week stats
  const weekDays = Array.from({ length: 7 }, (_, i) =>
    format(subDays(new Date(weekEnd + 'T23:59:59'), 6 - i), 'yyyy-MM-dd')
  );

  const weekTasks = tasks.filter(t => t.date >= weekStart && t.date <= weekEnd);
  const completedWeekTasks = weekTasks.filter(t => t.completed);
  const taskCompletionRate = weekTasks.length > 0
    ? Math.round((completedWeekTasks.length / weekTasks.length) * 100)
    : 0;

  const activeHabits = habits.filter(h => !h.isArchived);
  const habitConsistency = weekDays.length > 0 && activeHabits.length > 0
    ? Math.round(
        weekDays.reduce((acc, d) => {
          const done = activeHabits.filter(h => h.completions[d]).length;
          return acc + (done / activeHabits.length);
        }, 0) / weekDays.length * 100
      )
    : 0;

  const weekStudySessions = studySessions.filter(s => s.date >= weekStart && s.date <= weekEnd);
  const totalStudyMinutes = weekStudySessions.reduce((a, s) => a + s.durationMinutes, 0);
  const focusMinutes = focusSessions.filter(s => s.date >= weekStart && s.date <= weekEnd && s.completed).reduce((a, s) => a + s.durationMinutes, 0);

  const weekMoodEntries = journalEntries.filter(j => j.date >= weekStart && j.date <= weekEnd && j.type === 'daily' && j.mood);
  const avgMood = weekMoodEntries.length > 0
    ? (weekMoodEntries.reduce((a, j) => a + (j.mood || 0), 0) / weekMoodEntries.length).toFixed(1)
    : '—';

  const weekNotes = conceptNotes.filter(n => n.date >= weekStart && n.date <= weekEnd);
  const advancedContent = contentProjects.filter(p => {
    const updated = p.updatedAt.slice(0, 10);
    return updated >= weekStart && updated <= weekEnd;
  });

  // Study by topic this week
  const studyByTopic: Record<string, number> = {};
  weekStudySessions.forEach(s => {
    studyByTopic[s.subject] = (studyByTopic[s.subject] || 0) + s.durationMinutes;
  });

  // Weekly score
  const weekScore = Math.round(
    (taskCompletionRate * 0.25) +
    (habitConsistency * 0.25) +
    (Math.min(100, (totalStudyMinutes / (7 * 60)) * 100) * 0.25) +
    (Math.min(100, (focusMinutes / (7 * 30)) * 100) * 0.25)
  );

  const handleSave = () => {
    saveWeeklyReview({
      weekStart, weekEnd,
      score: weekScore,
      taskCompletionRate,
      habitConsistency,
      focusHours: Math.round(focusMinutes / 60),
      averageMood: parseFloat(avgMood as string) || 0,
      wentWell: form.wentWell.split('\n').filter(Boolean),
      failed: form.failed.split('\n').filter(Boolean),
      wins: form.wins.split('\n').filter(Boolean),
      lessons: form.lessons.split('\n').filter(Boolean),
      improvements: form.improvements.split('\n').filter(Boolean),
      nextActions: form.nextActions.split('\n').filter(Boolean),
      totalStudyMinutes,
      studyByTopic,
      conceptNotesWritten: weekNotes.length,
      contentProjectsAdvanced: advancedContent.map(p => p.title),
      deeplyUnderstood: form.deeplyUnderstood,
      stillUnclear: form.stillUnclear,
      researchProgressNote: form.researchProgressNote,
      libraryItemsCompleted: [],
    });
    alert('Weekly review saved! Great work this week. 🎉');
  };

  const SectionField: React.FC<{ label: string; color: string; icon: string; value: string; onChange: (v: string) => void; placeholder: string; rows?: number }> = ({
    label, color, icon, value, onChange, placeholder, rows = 3
  }) => (
    <Card>
      <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color, marginBottom: 8 }}>
        {icon} {label}
      </div>
      <textarea
        placeholder={placeholder}
        value={value}
        onChange={e => onChange(e.target.value)}
        rows={rows}
        style={{ borderLeft: `2px solid ${color}40` }}
      />
    </Card>
  );

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1200, margin: '0 auto', animation: 'fadeIn 0.4s ease' }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{
          margin: 0, fontSize: 24, fontWeight: 700, fontFamily: 'var(--font-display)',
          background: 'linear-gradient(135deg, #a78bfa, #10b981)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>Weekly Review</h1>
        <p style={{ margin: '4px 0 0', color: '#475569', fontSize: 13 }}>
          Week of {weekStart} → {weekEnd}
          {existingReview && <span style={{ color: '#10b981', marginLeft: 8 }}>✓ Saved</span>}
        </p>
      </div>

      {/* Weekly Score + Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 4fr', gap: 20, marginBottom: 24 }}>
        {/* Big Score */}
        <div style={{
          padding: '28px', background: 'rgba(124,58,237,0.08)',
          border: '1px solid rgba(124,58,237,0.2)', borderRadius: 16,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          textAlign: 'center',
        }}>
          <div style={{
            fontSize: 56, fontWeight: 800, fontFamily: 'var(--font-display)',
            color: weekScore >= 70 ? '#10b981' : weekScore >= 50 ? '#f59e0b' : '#f43f5e',
            lineHeight: 1,
          }}>{weekScore}</div>
          <div style={{ fontSize: 12, color: '#64748b', marginTop: 8, fontWeight: 600 }}>WEEKLY SCORE</div>
          <div style={{ fontSize: 11, color: '#374151', marginTop: 4 }}>
            {weekScore >= 80 ? '🏆 Outstanding week!' : weekScore >= 60 ? '✅ Solid progress' : weekScore >= 40 ? '📈 Keep building' : '🔄 Room to grow'}
          </div>
        </div>

        {/* Stats grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
          <StatCard label="Task Completion" value={`${taskCompletionRate}%`} color="#7c3aed" icon="✅" />
          <StatCard label="Habit Consistency" value={`${habitConsistency}%`} color="#f59e0b" icon="🔥" />
          <StatCard label="Study Time" value={`${Math.floor(totalStudyMinutes / 60)}h ${totalStudyMinutes % 60}m`} color="#06b6d4" icon="⚛️" />
          <StatCard label="Avg Mood" value={`${avgMood}`} color="#ec4899" icon="😊" />
        </div>
      </div>

      {/* Research & Study Summary */}
      <Card style={{ marginBottom: 24, background: 'rgba(6,182,212,0.04)', borderColor: 'rgba(6,182,212,0.2)' }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: '#22d3ee', marginBottom: 16, fontFamily: 'var(--font-display)' }}>
          ⚗️ Research & Study Week Summary
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 16 }}>
          <div style={{ padding: '12px', background: 'rgba(124,58,237,0.08)', borderRadius: 10, textAlign: 'center' }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: '#7c3aed', fontFamily: 'var(--font-display)' }}>{Math.floor(totalStudyMinutes / 60)}h</div>
            <div style={{ fontSize: 11, color: '#475569' }}>Total Study</div>
          </div>
          <div style={{ padding: '12px', background: 'rgba(245,158,11,0.08)', borderRadius: 10, textAlign: 'center' }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: '#f59e0b', fontFamily: 'var(--font-display)' }}>{weekNotes.length}</div>
            <div style={{ fontSize: 11, color: '#475569' }}>Concept Notes</div>
          </div>
          <div style={{ padding: '12px', background: 'rgba(16,185,129,0.08)', borderRadius: 10, textAlign: 'center' }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: '#10b981', fontFamily: 'var(--font-display)' }}>{advancedContent.length}</div>
            <div style={{ fontSize: 11, color: '#475569' }}>Content Projects Advanced</div>
          </div>
        </div>

        {/* Study by topic */}
        {Object.keys(studyByTopic).length > 0 && (
          <div>
            <div style={{ fontSize: 11, color: '#64748b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
              Study Breakdown This Week
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {Object.entries(studyByTopic).map(([s, mins]) => (
                <div key={s} style={{
                  padding: '6px 12px', background: 'rgba(124,58,237,0.1)',
                  border: '1px solid rgba(124,58,237,0.2)', borderRadius: 8,
                  fontSize: 12, color: '#a78bfa',
                }}>
                  {s}: <strong>{Math.floor(mins / 60)}h {mins % 60}m</strong>
                </div>
              ))}
            </div>
          </div>
        )}

        {advancedContent.length > 0 && (
          <div style={{ marginTop: 12 }}>
            <div style={{ fontSize: 11, color: '#64748b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
              Content Projects Touched
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {advancedContent.map(p => (
                <Badge key={p.id} color="gold">{p.title}</Badge>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* Reflection Sections */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
        <SectionField
          label="What Went Well" color="#10b981" icon="🏆"
          value={form.wins} onChange={v => setForm(f => ({ ...f, wins: v }))}
          placeholder="What worked? What are you proud of this week?"
        />
        <SectionField
          label="What Failed / Didn't Work" color="#f43f5e" icon="⚠️"
          value={form.failed} onChange={v => setForm(f => ({ ...f, failed: v }))}
          placeholder="What didn't go as planned? Be honest."
        />
        <SectionField
          label="Key Lessons Learned" color="#a78bfa" icon="💡"
          value={form.lessons} onChange={v => setForm(f => ({ ...f, lessons: v }))}
          placeholder="What did you learn this week about physics, research, or yourself?"
        />
        <SectionField
          label="Improvements for Next Week" color="#06b6d4" icon="📈"
          value={form.improvements} onChange={v => setForm(f => ({ ...f, improvements: v }))}
          placeholder="What specific changes will you make next week?"
        />
        <SectionField
          label="Next Week's Top Actions" color="#f59e0b" icon="🚀"
          value={form.nextActions} onChange={v => setForm(f => ({ ...f, nextActions: v }))}
          placeholder="What are the 3-5 most important actions for next week?"
        />
        <SectionField
          label="What I Deeply Understood" color="#10b981" icon="✅"
          value={form.deeplyUnderstood} onChange={v => setForm(f => ({ ...f, deeplyUnderstood: v }))}
          placeholder="What physics or research concepts clicked deeply this week?"
        />
        <SectionField
          label="Still Unclear / Need Revisiting" color="#f43f5e" icon="❓"
          value={form.stillUnclear} onChange={v => setForm(f => ({ ...f, stillUnclear: v }))}
          placeholder="What's still fuzzy? What derivation needs more work?"
        />
        <SectionField
          label="Research Progress Note" color="#06b6d4" icon="⚗️"
          value={form.researchProgressNote} onChange={v => setForm(f => ({ ...f, researchProgressNote: v }))}
          placeholder="Where is your DFT/CASTEP work? What moved forward? What's blocked?"
        />
      </div>

      {/* Past Reviews */}
      {weeklyReviews.length > 0 && (
        <Card style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>
            📅 Past Weekly Reviews
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {weeklyReviews.slice(0, 5).map(r => (
              <div key={r.id} style={{
                display: 'flex', alignItems: 'center', gap: 14, padding: '10px 14px',
                background: 'rgba(255,255,255,0.03)', borderRadius: 10,
              }}>
                <div style={{ fontSize: 12, color: '#64748b' }}>{r.weekStart} → {r.weekEnd}</div>
                <div style={{
                  fontSize: 18, fontWeight: 700, color: r.score >= 70 ? '#10b981' : r.score >= 50 ? '#f59e0b' : '#f43f5e',
                  fontFamily: 'var(--font-display)',
                }}>{r.score}</div>
                <div style={{ fontSize: 11, color: '#475569' }}>
                  Tasks: {r.taskCompletionRate}% · Habits: {r.habitConsistency}% · Study: {Math.floor(r.totalStudyMinutes / 60)}h
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Button onClick={handleSave} size="lg" style={{ width: '100%', justifyContent: 'center' }}>
        📅 Save Weekly Review
      </Button>
    </div>
  );
};
