import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { Card, Button, Badge, Modal, ProgressBar, Tabs, StatCard } from '../components/ui';
import type { Goal, GoalTimeframe, Priority, TaskCategory, Status } from '../types';

const STATUS_ICONS: Record<Status, string> = {
  active: '🟢', paused: '🟡', completed: '🎉', dropped: '⛔', blocked: '🔴',
};

const getMatrixQuadrant = (importance: number, urgency: number) => {
  if (importance >= 4 && urgency >= 4) return { label: 'Do First', color: '#f43f5e', bg: 'rgba(244,63,94,0.1)' };
  if (importance >= 4 && urgency < 4) return { label: 'Schedule', color: '#7c3aed', bg: 'rgba(124,58,237,0.1)' };
  if (importance < 4 && urgency >= 4) return { label: 'Delegate', color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' };
  return { label: 'Eliminate', color: '#475569', bg: 'rgba(71,85,105,0.1)' };
};

export const GoalsPage: React.FC = () => {
  const { goals, addGoal, updateGoal, deleteGoal } = useStore();
  const [activeTab, setActiveTab] = useState('list');
  const [filterTimeframe, setFilterTimeframe] = useState<GoalTimeframe | 'all'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editGoal, setEditGoal] = useState<Goal | null>(null);
  const [form, setForm] = useState({
    title: '', description: '', timeframe: 'yearly' as GoalTimeframe,
    category: 'study' as TaskCategory, priority: 'high' as Priority,
    importance: 4 as 1|2|3|4|5, urgency: 3 as 1|2|3|4|5,
    progress: 0, status: 'active' as Status, dueDate: '',
    notes: '', subject: '',
  });

  const activeGoals = goals.filter(g => g.status === 'active');
  const completedGoals = goals.filter(g => g.status === 'completed');
  const avgProgress = activeGoals.length > 0
    ? Math.round(activeGoals.reduce((a, g) => a + g.progress, 0) / activeGoals.length)
    : 0;

  const filteredGoals = goals.filter(g =>
    filterTimeframe === 'all' || g.timeframe === filterTimeframe
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      ...form,
      milestones: editGoal?.milestones || [],
      linkedHabitIds: editGoal?.linkedHabitIds || [],
      linkedTaskIds: editGoal?.linkedTaskIds || [],
      dueDate: form.dueDate || undefined,
      notes: form.notes || undefined,
      subject: form.subject as any || undefined,
    };
    if (editGoal) {
      updateGoal(editGoal.id, data);
      setEditGoal(null);
    } else {
      addGoal(data);
    }
    setForm({
      title: '', description: '', timeframe: 'yearly', category: 'study', priority: 'high',
      importance: 4, urgency: 3, progress: 0, status: 'active', dueDate: '', notes: '', subject: '',
    });
    setModalOpen(false);
  };

  const openEdit = (g: Goal) => {
    setEditGoal(g);
    setForm({
      title: g.title, description: g.description || '', timeframe: g.timeframe,
      category: g.category, priority: g.priority, importance: g.importance, urgency: g.urgency,
      progress: g.progress, status: g.status, dueDate: g.dueDate || '',
      notes: g.notes || '', subject: g.subject || '',
    });
    setModalOpen(true);
  };

  const toggleMilestone = (goalId: string, milestoneId: string) => {
    const goal = goals.find(g => g.id === goalId);
    if (!goal) return;
    const milestones = goal.milestones.map(m =>
      m.id === milestoneId ? { ...m, completed: !m.completed } : m
    );
    const progress = Math.round((milestones.filter(m => m.completed).length / milestones.length) * 100);
    updateGoal(goalId, { milestones, progress });
  };

  const GoalCard: React.FC<{ goal: Goal }> = ({ goal }) => {
    const [expanded, setExpanded] = useState(false);
    const q = getMatrixQuadrant(goal.importance, goal.urgency);
    const completedMilestones = goal.milestones.filter(m => m.completed).length;
    const progressColor = goal.progress >= 70 ? '#10b981' : goal.progress >= 40 ? '#f59e0b' : '#7c3aed';

    return (
      <Card style={{ marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
          {/* Progress Ring Indicator */}
          <div style={{ position: 'relative', width: 52, height: 52, flexShrink: 0 }}>
            <svg width="52" height="52" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="26" cy="26" r="22" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="4" />
              <circle
                cx="26" cy="26" r="22" fill="none"
                stroke={progressColor} strokeWidth="4"
                strokeDasharray={`${2 * Math.PI * 22}`}
                strokeDashoffset={`${2 * Math.PI * 22 * (1 - goal.progress / 100)}`}
                strokeLinecap="round"
                style={{ transition: 'stroke-dashoffset 0.6s' }}
              />
            </svg>
            <div style={{
              position: 'absolute', inset: 0, display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontSize: 11, fontWeight: 700, color: progressColor,
            }}>{goal.progress}%</div>
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: '#f1f5f9' }}>{goal.title}</span>
              <span style={{ fontSize: 12 }}>{STATUS_ICONS[goal.status]}</span>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
              <Badge color={goal.timeframe === 'yearly' ? 'emerald' : goal.timeframe === 'monthly' ? 'gold' : goal.timeframe === 'weekly' ? 'violet' : 'cyan'}>
                {goal.timeframe}
              </Badge>
              <Badge color="slate">{goal.category}</Badge>
              <div style={{
                display: 'inline-flex', alignItems: 'center',
                padding: '2px 8px', borderRadius: '99px',
                fontSize: '11px', fontWeight: 600,
                background: q.bg, color: q.color,
              }}>{q.label}</div>
              {goal.dueDate && (
                <span style={{ fontSize: 11, color: '#475569' }}>Due: {goal.dueDate}</span>
              )}
            </div>
            {goal.description && (
              <p style={{ fontSize: 12, color: '#64748b', margin: '0 0 8px', lineHeight: 1.5 }}>{goal.description}</p>
            )}
            <ProgressBar value={goal.progress} color={progressColor} height={4} glow />

            {goal.milestones.length > 0 && (
              <div style={{ marginTop: 8 }}>
                <div style={{ fontSize: 11, color: '#475569', marginBottom: 4 }}>
                  Milestones: {completedMilestones}/{goal.milestones.length}
                </div>
                {expanded && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 8 }}>
                    {goal.milestones.map(m => (
                      <div
                        key={m.id}
                        onClick={() => toggleMilestone(goal.id, m.id)}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', padding: '6px 8px',
                          background: 'rgba(255,255,255,0.03)', borderRadius: 7,
                          opacity: m.completed ? 0.7 : 1,
                        }}
                      >
                        <div style={{
                          width: 14, height: 14, borderRadius: 4,
                          background: m.completed ? 'linear-gradient(135deg, #10b981, #34d399)' : 'transparent',
                          border: m.completed ? 'none' : '1px solid rgba(255,255,255,0.2)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 9, color: '#fff', flexShrink: 0,
                        }}>
                          {m.completed ? '✓' : ''}
                        </div>
                        <span style={{
                          fontSize: 12, color: m.completed ? '#475569' : '#cbd5e1',
                          textDecoration: m.completed ? 'line-through' : 'none',
                        }}>{m.title}</span>
                        {m.dueDate && <span style={{ fontSize: 10, color: '#374151', marginLeft: 'auto' }}>{m.dueDate}</span>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flexShrink: 0 }}>
            <button
              onClick={() => setExpanded(!expanded)}
              style={{
                background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 7, color: '#64748b', cursor: 'pointer', padding: '4px 8px', fontSize: 11,
                fontFamily: 'var(--font-body)',
              }}
            >{expanded ? '▲' : '▼'}</button>
            <button onClick={() => openEdit(goal)} style={{
              background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)',
              borderRadius: 7, color: '#a78bfa', cursor: 'pointer', padding: '4px 8px', fontSize: 11,
              fontFamily: 'var(--font-body)',
            }}>Edit</button>
            <button onClick={() => deleteGoal(goal.id)} style={{
              background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.15)',
              borderRadius: 7, color: '#f43f5e', cursor: 'pointer', padding: '4px 8px', fontSize: 11,
              fontFamily: 'var(--font-body)',
            }}>Del</button>
          </div>
        </div>
      </Card>
    );
  };

  // Eisenhower Matrix
  const EisenhowerMatrix = () => {
    const quadrants = [
      { label: 'Do First', color: '#f43f5e', bg: 'rgba(244,63,94,0.08)', border: 'rgba(244,63,94,0.2)', icon: '🔴', desc: 'Important & Urgent' },
      { label: 'Schedule', color: '#7c3aed', bg: 'rgba(124,58,237,0.08)', border: 'rgba(124,58,237,0.2)', icon: '🟣', desc: 'Important, Not Urgent' },
      { label: 'Delegate', color: '#f59e0b', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.2)', icon: '🟡', desc: 'Urgent, Not Important' },
      { label: 'Eliminate', color: '#475569', bg: 'rgba(71,85,105,0.08)', border: 'rgba(71,85,105,0.2)', icon: '⚫', desc: 'Not Important, Not Urgent' },
    ];

    const getGoalsForQuadrant = (label: string) =>
      activeGoals.filter(g => getMatrixQuadrant(g.importance, g.urgency).label === label);

    return (
      <div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, position: 'relative' }}>
          {/* Axis labels */}
          <div style={{
            position: 'absolute', top: '50%', left: -60, transform: 'translateY(-50%) rotate(-90deg)',
            fontSize: 11, color: '#475569', fontWeight: 600, whiteSpace: 'nowrap',
          }}>IMPORTANCE →</div>
          <div style={{
            position: 'absolute', bottom: -28, left: '50%', transform: 'translateX(-50%)',
            fontSize: 11, color: '#475569', fontWeight: 600,
          }}>URGENCY →</div>

          {quadrants.map(q => {
            const qGoals = getGoalsForQuadrant(q.label);
            return (
              <div key={q.label} style={{
                padding: '16px', borderRadius: 14, minHeight: 160,
                background: q.bg, border: `1px solid ${q.border}`,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                  <span>{q.icon}</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: q.color }}>{q.label}</span>
                  <span style={{ fontSize: 10, color: '#475569', marginLeft: 4 }}>{q.desc}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {qGoals.map(g => (
                    <div key={g.id} style={{
                      padding: '8px 10px', background: 'rgba(0,0,0,0.3)', borderRadius: 8, fontSize: 12, color: '#cbd5e1',
                    }}>
                      <div style={{ fontWeight: 500 }}>{g.title}</div>
                      <div style={{ fontSize: 10, color: '#475569', marginTop: 2 }}>{g.progress}% · {g.timeframe}</div>
                    </div>
                  ))}
                  {qGoals.length === 0 && (
                    <div style={{ fontSize: 12, color: '#374151', fontStyle: 'italic' }}>No goals here</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1300, margin: '0 auto', animation: 'fadeIn 0.4s ease' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{
            margin: 0, fontSize: 24, fontWeight: 700, fontFamily: 'var(--font-display)',
            background: 'linear-gradient(135deg, #10b981, #7c3aed)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>Goal System</h1>
          <p style={{ margin: '4px 0 0', color: '#475569', fontSize: 13 }}>Long-term vision, short-term execution.</p>
        </div>
        <Button onClick={() => { setEditGoal(null); setModalOpen(true); }}>+ New Goal</Button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 24 }}>
        <StatCard label="Active Goals" value={activeGoals.length} color="#7c3aed" icon="🎯" />
        <StatCard label="Avg Progress" value={`${avgProgress}%`} color="#10b981" icon="📈" />
        <StatCard label="Completed" value={completedGoals.length} color="#f59e0b" icon="🎉" />
        <StatCard label="Total Goals" value={goals.length} color="#06b6d4" icon="🏆" />
      </div>

      {/* Tabs */}
      <div style={{ marginBottom: 24 }}>
        <Tabs
          tabs={[
            { id: 'list', label: 'Goal List', icon: '📋' },
            { id: 'matrix', label: 'Eisenhower Matrix', icon: '⚡' },
          ]}
          active={activeTab}
          onChange={setActiveTab}
        />
      </div>

      {activeTab === 'list' && (
        <>
          {/* Filter */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
            {(['all', 'daily', 'weekly', 'monthly', 'yearly'] as const).map(tf => (
              <button
                key={tf}
                onClick={() => setFilterTimeframe(tf)}
                style={{
                  padding: '6px 14px', borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 500,
                  fontFamily: 'var(--font-body)', transition: 'all 0.2s',
                  background: filterTimeframe === tf ? 'rgba(124,58,237,0.2)' : 'rgba(255,255,255,0.04)',
                  border: `1px solid ${filterTimeframe === tf ? 'rgba(124,58,237,0.4)' : 'rgba(255,255,255,0.08)'}`,
                  color: filterTimeframe === tf ? '#a78bfa' : '#64748b',
                }}
              >{tf.charAt(0).toUpperCase() + tf.slice(1)}</button>
            ))}
          </div>

          {/* Goals */}
          {filteredGoals.map(g => <GoalCard key={g.id} goal={g} />)}

          {filteredGoals.length === 0 && (
            <div style={{ textAlign: 'center', padding: '48px', color: '#374151' }}>
              No goals found. Create your first goal.
            </div>
          )}
        </>
      )}

      {activeTab === 'matrix' && (
        <Card style={{ padding: '24px 24px 40px 70px' }}>
          <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 20 }}>
            🧠 Eisenhower Decision Matrix
          </div>
          <EisenhowerMatrix />
        </Card>
      )}

      {/* Goal Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditGoal(null); }}
        title={editGoal ? 'Edit Goal' : 'New Goal'}
        width={600}
      >
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Goal Title *</label>
              <input placeholder="What do you want to achieve?" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required autoFocus />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Description</label>
              <textarea placeholder="Why this matters, how you'll get there..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Timeframe</label>
                <select value={form.timeframe} onChange={e => setForm(f => ({ ...f, timeframe: e.target.value as GoalTimeframe }))}>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Category</label>
                <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value as TaskCategory }))}>
                  <option value="study">📚 Study</option>
                  <option value="research">🔬 Research</option>
                  <option value="content">🎬 Content</option>
                  <option value="personal">👤 Personal</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Status</label>
                <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as Status }))}>
                  <option value="active">Active</option>
                  <option value="paused">Paused</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Progress %</label>
                <input type="number" min={0} max={100} value={form.progress} onChange={e => setForm(f => ({ ...f, progress: Number(e.target.value) }))} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Importance (1-5)</label>
                <input type="number" min={1} max={5} value={form.importance} onChange={e => setForm(f => ({ ...f, importance: Number(e.target.value) as 1|2|3|4|5 }))} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Urgency (1-5)</label>
                <input type="number" min={1} max={5} value={form.urgency} onChange={e => setForm(f => ({ ...f, urgency: Number(e.target.value) as 1|2|3|4|5 }))} />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Due Date</label>
                <input type="date" value={form.dueDate} onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Subject Area</label>
                <input placeholder="e.g., Quantum Mechanics" value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <Button variant="ghost" type="button" onClick={() => { setModalOpen(false); setEditGoal(null); }}>Cancel</Button>
              <Button type="submit">{editGoal ? 'Update Goal' : 'Create Goal'}</Button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};
