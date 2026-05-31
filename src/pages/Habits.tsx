import React, { useState } from 'react';
import { format, subDays } from 'date-fns';
import { useStore } from '../store/useStore';
import { Card, Button, Modal, ProgressBar, Tabs } from '../components/ui';
import type { Habit, HabitFrequency, TaskCategory } from '../types';

const HABIT_COLORS = ['#7c3aed', '#06b6d4', '#10b981', '#f59e0b', '#f43f5e', '#ec4899', '#8b5cf6', '#0ea5e9'];
const HABIT_ICONS = ['⚛️', '🔬', '📖', '📝', '🏃', '🎬', '🪞', '💧', '📐', '🧘', '✍️', '🎯', '📊', '🔥'];

const getStreak = (completions: Record<string, boolean>): number => {
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const d = format(subDays(today, i), 'yyyy-MM-dd');
    if (completions[d]) streak++;
    else if (i > 0) break;
  }
  return streak;
};

const get30DayRate = (completions: Record<string, boolean>): number => {
  let done = 0;
  for (let i = 0; i < 30; i++) {
    const d = format(subDays(new Date(), i), 'yyyy-MM-dd');
    if (completions[d]) done++;
  }
  return Math.round((done / 30) * 100);
};

const get7Days = (): string[] => {
  return Array.from({ length: 7 }, (_, i) =>
    format(subDays(new Date(), 6 - i), 'yyyy-MM-dd')
  );
};

export const HabitsPage: React.FC = () => {
  const { habits, addHabit, toggleHabit, updateHabit, deleteHabit } = useStore();
  const [activeTab, setActiveTab] = useState('tracker');
  const [modalOpen, setModalOpen] = useState(false);
  const [editHabit, setEditHabit] = useState<Habit | null>(null);
  const [form, setForm] = useState({
    name: '', description: '', identity: '', category: 'study' as TaskCategory,
    frequency: 'daily' as HabitFrequency, color: '#7c3aed', icon: '⚛️',
  });

  const today = format(new Date(), 'yyyy-MM-dd');
  const sevenDays = get7Days();
  const dayLabels = sevenDays.map(d => format(new Date(d + 'T00:00:00'), 'EEE'));

  const activeHabits = habits.filter(h => !h.isArchived);
  const completedToday = activeHabits.filter(h => h.completions[today]);
  const habitPct = activeHabits.length > 0
    ? Math.round((completedToday.length / activeHabits.length) * 100)
    : 0;

  const overallStreak = activeHabits.length > 0
    ? Math.min(...activeHabits.map(h => getStreak(h.completions)))
    : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editHabit) {
      updateHabit(editHabit.id, form);
      setEditHabit(null);
    } else {
      addHabit({ ...form, isArchived: false, linkedGoalId: undefined, targetDays: undefined });
    }
    setForm({ name: '', description: '', identity: '', category: 'study', frequency: 'daily', color: '#7c3aed', icon: '⚛️' });
    setModalOpen(false);
  };

  const openEdit = (h: Habit) => {
    setEditHabit(h);
    setForm({
      name: h.name, description: h.description || '', identity: h.identity,
      category: h.category, frequency: h.frequency, color: h.color, icon: h.icon,
    });
    setModalOpen(true);
  };

  // Heatmap data (last 12 weeks = 84 days)
  const heatmapDays = Array.from({ length: 84 }, (_, i) =>
    format(subDays(new Date(), 83 - i), 'yyyy-MM-dd')
  );

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1300, margin: '0 auto', animation: 'fadeIn 0.4s ease' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{
            margin: 0, fontSize: 24, fontWeight: 700, fontFamily: 'var(--font-display)',
            background: 'linear-gradient(135deg, #f59e0b, #10b981)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>Habit Tracker</h1>
          <p style={{ margin: '4px 0 0', color: '#475569', fontSize: 13 }}>Identity-based consistency. Build who you're becoming.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <div style={{
            padding: '10px 16px', background: 'rgba(245,158,11,0.1)',
            border: '1px solid rgba(245,158,11,0.25)', borderRadius: 10,
            textAlign: 'center',
          }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: '#f59e0b', fontFamily: 'var(--font-display)' }}>{overallStreak}🔥</div>
            <div style={{ fontSize: 10, color: '#64748b' }}>Streak</div>
          </div>
          <div style={{
            padding: '10px 16px', background: `rgba(${habitPct >= 80 ? '16,185,129' : habitPct >= 50 ? '245,158,11' : '244,63,94'},0.1)`,
            border: `1px solid rgba(${habitPct >= 80 ? '16,185,129' : habitPct >= 50 ? '245,158,11' : '244,63,94'},0.25)`,
            borderRadius: 10, textAlign: 'center',
          }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: habitPct >= 80 ? '#10b981' : habitPct >= 50 ? '#f59e0b' : '#f43f5e', fontFamily: 'var(--font-display)' }}>{habitPct}%</div>
            <div style={{ fontSize: 10, color: '#64748b' }}>Today</div>
          </div>
          <Button onClick={() => { setEditHabit(null); setModalOpen(true); }}>+ Add Habit</Button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ marginBottom: 24 }}>
        <Tabs
          tabs={[
            { id: 'tracker', label: 'Daily Tracker', icon: '✅' },
            { id: 'heatmap', label: 'Heatmap', icon: '🗓️' },
            { id: 'stats', label: 'Stats', icon: '📊' },
          ]}
          active={activeTab}
          onChange={setActiveTab}
        />
      </div>

      {activeTab === 'tracker' && (
        <>
          {/* 7-Day overview */}
          <Card style={{ marginBottom: 20 }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th style={{ textAlign: 'left', padding: '8px 12px', fontSize: 12, color: '#475569', fontWeight: 600, minWidth: 220 }}>Habit</th>
                    {sevenDays.map((d, i) => (
                      <th key={d} style={{
                        textAlign: 'center', padding: '8px 6px', fontSize: 11, fontWeight: 600,
                        color: d === today ? '#a78bfa' : '#475569',
                        minWidth: 50,
                      }}>
                        <div>{dayLabels[i]}</div>
                        <div style={{ fontSize: 10, color: '#374151' }}>{format(new Date(d + 'T00:00:00'), 'd')}</div>
                      </th>
                    ))}
                    <th style={{ textAlign: 'center', padding: '8px 12px', fontSize: 11, color: '#475569', fontWeight: 600 }}>Streak</th>
                    <th style={{ textAlign: 'center', padding: '8px 12px', fontSize: 11, color: '#475569', fontWeight: 600 }}>30-Day</th>
                    <th style={{ padding: '8px 6px', minWidth: 60 }} />
                  </tr>
                </thead>
                <tbody>
                  {activeHabits.map(h => {
                    const streak = getStreak(h.completions);
                    const rate30 = get30DayRate(h.completions);
                    return (
                      <tr key={h.id} style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
                        <td style={{ padding: '10px 12px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{
                              width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                              background: `${h.color}20`, border: `1px solid ${h.color}40`,
                              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14,
                            }}>{h.icon}</div>
                            <div>
                              <div style={{ fontSize: 13, fontWeight: 500, color: '#e2e8f0' }}>{h.name}</div>
                              <div style={{ fontSize: 10, color: '#475569' }}>
                                {h.frequency} · {h.category}
                              </div>
                            </div>
                          </div>
                        </td>
                        {sevenDays.map(d => {
                          const done = !!h.completions[d];
                          return (
                            <td key={d} style={{ textAlign: 'center', padding: '10px 6px' }}>
                              <div
                                onClick={() => toggleHabit(h.id, d)}
                                style={{
                                  width: 30, height: 30, borderRadius: 8, margin: '0 auto',
                                  background: done ? `${h.color}` : 'rgba(255,255,255,0.05)',
                                  border: `1px solid ${done ? h.color + '80' : 'rgba(255,255,255,0.08)'}`,
                                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                                  cursor: 'pointer', fontSize: 13, color: '#fff',
                                  transition: 'all 0.2s',
                                  boxShadow: done ? `0 0 10px ${h.color}40` : 'none',
                                }}
                                onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.opacity = '0.8'; }}
                                onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.opacity = '1'; }}
                              >
                                {done ? '✓' : ''}
                              </div>
                            </td>
                          );
                        })}
                        <td style={{ textAlign: 'center', padding: '10px 12px' }}>
                          <span style={{
                            fontSize: 13, fontWeight: 700,
                            color: streak >= 7 ? '#f59e0b' : streak >= 3 ? '#10b981' : '#64748b',
                          }}>
                            {streak > 0 ? `${streak}🔥` : '—'}
                          </span>
                        </td>
                        <td style={{ textAlign: 'center', padding: '10px 12px' }}>
                          <span style={{
                            fontSize: 12, fontWeight: 600,
                            color: rate30 >= 80 ? '#10b981' : rate30 >= 50 ? '#f59e0b' : '#f43f5e',
                          }}>{rate30}%</span>
                        </td>
                        <td style={{ padding: '10px 6px' }}>
                          <div style={{ display: 'flex', gap: 4 }}>
                            <button onClick={() => openEdit(h)} style={{
                              background: 'none', border: 'none', color: '#475569', cursor: 'pointer', fontSize: 12, padding: 2,
                            }}>✏️</button>
                            <button onClick={() => deleteHabit(h.id)} style={{
                              background: 'none', border: 'none', color: '#f43f5e', cursor: 'pointer', fontSize: 12, padding: 2,
                            }}>🗑</button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Identity statements */}
          <Card>
            <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>
              🧠 Your Identity Statements
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
              {activeHabits.map(h => (
                <div key={h.id} style={{
                  padding: '12px 14px', borderRadius: 10,
                  background: `${h.color}08`,
                  border: `1px solid ${h.color}20`,
                  borderLeft: `3px solid ${h.color}`,
                }}>
                  <div style={{ fontSize: 14, marginBottom: 4 }}>{h.icon}</div>
                  <div style={{ fontSize: 12, color: '#94a3b8', fontStyle: 'italic', lineHeight: 1.5 }}>
                    "{h.identity || `I am someone who ${h.name.toLowerCase()} every day.`}"
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}

      {activeTab === 'heatmap' && (
        <Card>
          <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 16 }}>
            📅 12-Week Consistency Heatmap
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {activeHabits.map(h => {
              const streak = getStreak(h.completions);
              const rate30 = get30DayRate(h.completions);
              return (
                <div key={h.id}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                    <span style={{ fontSize: 14 }}>{h.icon}</span>
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#e2e8f0', flex: 1 }}>{h.name}</span>
                    <span style={{ fontSize: 11, color: '#64748b' }}>Streak: </span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: streak >= 7 ? '#f59e0b' : '#64748b' }}>{streak}🔥</span>
                    <span style={{ fontSize: 11, color: '#64748b' }}>30-day: </span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: rate30 >= 70 ? '#10b981' : '#f59e0b' }}>{rate30}%</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(84, 1fr)', gap: 2 }}>
                    {heatmapDays.map(d => {
                      const done = !!h.completions[d];
                      return (
                        <div
                          key={d}
                          title={`${d}: ${done ? '✓' : '✗'}`}
                          style={{
                            aspectRatio: '1', borderRadius: 2,
                            background: done ? h.color : 'rgba(255,255,255,0.05)',
                            transition: 'transform 0.1s',
                            cursor: 'pointer',
                          }}
                          onClick={() => toggleHabit(h.id, d)}
                          onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.transform = 'scale(1.5)'; }}
                          onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = 'scale(1)'; }}
                        />
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {activeTab === 'stats' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
          {activeHabits.map(h => {
            const streak = getStreak(h.completions);
            const rate30 = get30DayRate(h.completions);
            const rate7 = Math.round((sevenDays.filter(d => h.completions[d]).length / 7) * 100);
            return (
              <Card key={h.id} style={{ padding: '18px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: 10,
                    background: `${h.color}20`, border: `1px solid ${h.color}40`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0,
                  }}>{h.icon}</div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#e2e8f0' }}>{h.name}</div>
                    <div style={{ fontSize: 11, color: '#475569' }}>{h.identity}</div>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 12 }}>
                  <div style={{ textAlign: 'center', padding: '8px', background: 'rgba(255,255,255,0.03)', borderRadius: 8 }}>
                    <div style={{ fontSize: 18, fontWeight: 700, color: '#f59e0b' }}>{streak}🔥</div>
                    <div style={{ fontSize: 10, color: '#475569' }}>Streak</div>
                  </div>
                  <div style={{ textAlign: 'center', padding: '8px', background: 'rgba(255,255,255,0.03)', borderRadius: 8 }}>
                    <div style={{ fontSize: 18, fontWeight: 700, color: rate30 >= 70 ? '#10b981' : '#f59e0b' }}>{rate30}%</div>
                    <div style={{ fontSize: 10, color: '#475569' }}>30-day</div>
                  </div>
                  <div style={{ textAlign: 'center', padding: '8px', background: 'rgba(255,255,255,0.03)', borderRadius: 8 }}>
                    <div style={{ fontSize: 18, fontWeight: 700, color: rate7 >= 70 ? '#10b981' : '#f59e0b' }}>{rate7}%</div>
                    <div style={{ fontSize: 10, color: '#475569' }}>7-day</div>
                  </div>
                </div>
                <ProgressBar value={rate30} color={h.color} height={4} glow />
                <div style={{ marginTop: 8, fontSize: 11, color: '#475569' }}>
                  {rate30 >= 80 ? '🟢 Excellent consistency' : rate30 >= 50 ? '🟡 Building the habit' : '🔴 Needs attention'}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditHabit(null); }}
        title={editHabit ? 'Edit Habit' : 'Add Habit'}
      >
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Habit Name *</label>
              <input placeholder="e.g., Morning Study Block" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required autoFocus />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Identity Statement</label>
              <input placeholder='e.g., "I am a physicist who studies every day"' value={form.identity} onChange={e => setForm(f => ({ ...f, identity: e.target.value }))} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Category</label>
                <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value as TaskCategory }))}>
                  <option value="study">📚 Study</option>
                  <option value="research">🔬 Research</option>
                  <option value="content">🎬 Content</option>
                  <option value="health">💚 Health</option>
                  <option value="personal">👤 Personal</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Frequency</label>
                <select value={form.frequency} onChange={e => setForm(f => ({ ...f, frequency: e.target.value as HabitFrequency }))}>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                </select>
              </div>
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Icon</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {HABIT_ICONS.map(icon => (
                  <button key={icon} type="button" onClick={() => setForm(f => ({ ...f, icon }))}
                    style={{
                      width: 36, height: 36, borderRadius: 8, fontSize: 16, cursor: 'pointer',
                      background: form.icon === icon ? 'rgba(124,58,237,0.2)' : 'rgba(255,255,255,0.04)',
                      border: `1px solid ${form.icon === icon ? 'rgba(124,58,237,0.4)' : 'rgba(255,255,255,0.08)'}`,
                    }}>{icon}</button>
                ))}
              </div>
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Color</label>
              <div style={{ display: 'flex', gap: 8 }}>
                {HABIT_COLORS.map(c => (
                  <div key={c} onClick={() => setForm(f => ({ ...f, color: c }))}
                    style={{
                      width: 28, height: 28, borderRadius: 6, background: c, cursor: 'pointer',
                      border: `2px solid ${form.color === c ? '#fff' : 'transparent'}`,
                      boxShadow: form.color === c ? `0 0 12px ${c}80` : 'none',
                      transition: 'all 0.2s',
                    }} />
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <Button variant="ghost" type="button" onClick={() => { setModalOpen(false); setEditHabit(null); }}>Cancel</Button>
              <Button type="submit">{editHabit ? 'Update' : 'Add Habit'}</Button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};
