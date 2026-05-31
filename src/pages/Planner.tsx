import React, { useState } from 'react';
import { format, subDays } from 'date-fns';
import { useStore } from '../store/useStore';
import { Card, Button, Badge, Modal, ProgressBar, Select } from '../components/ui';
import type { Task, Priority, TaskCategory } from '../types';

const CATEGORY_COLORS: Record<TaskCategory, string> = {
  study: '#7c3aed',
  research: '#06b6d4',
  content: '#f59e0b',
  admin: '#64748b',
  health: '#10b981',
  personal: '#ec4899',
};

const PRIORITY_COLORS: Record<Priority, string> = {
  critical: '#f43f5e',
  high: '#f59e0b',
  medium: '#7c3aed',
  low: '#475569',
};

const DEEP_WORK_BLOCKS = [
  { id: 'study', label: 'Study Block', icon: '⚛️', color: '#7c3aed', range: '07:00 – 10:00', duration: 180 },
  { id: 'research', label: 'Research Block', icon: '🔬', color: '#06b6d4', range: '10:30 – 13:00', duration: 150 },
  { id: 'content', label: 'Content Block', icon: '🎬', color: '#f59e0b', range: '15:00 – 17:00', duration: 120 },
];

interface TaskFormData {
  title: string;
  category: TaskCategory;
  priority: Priority;
  estimatedMinutes: string;
  isTopPriority: boolean;
  isMustWin: boolean;
  subject: string;
  notes: string;
  date: string;
}

const defaultForm = (date: string): TaskFormData => ({
  title: '', category: 'study', priority: 'medium',
  estimatedMinutes: '', isTopPriority: false, isMustWin: false,
  subject: '', notes: '', date,
});

export const PlannerPage: React.FC = () => {
  const { tasks, addTask, toggleTask, updateTask, deleteTask } = useStore();
  const today = format(new Date(), 'yyyy-MM-dd');
  const yesterday = format(subDays(new Date(), 1), 'yyyy-MM-dd');

  const [selectedDate, setSelectedDate] = useState(today);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<TaskFormData>(defaultForm(today));
  const [completedBlocks, setCompletedBlocks] = useState<Record<string, boolean>>({});
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const dayTasks = tasks.filter(t => t.date === selectedDate);
  const planned = dayTasks.filter(t => !t.completed);
  const completed = dayTasks.filter(t => t.completed);
  const carryOver = tasks.filter(t => t.date === yesterday && !t.completed);
  const overdue = tasks.filter(t => t.date < yesterday && t.date !== today && !t.completed);

  const completionPct = dayTasks.length > 0
    ? Math.round((completed.length / dayTasks.length) * 100)
    : 0;

  const totalEstimated = dayTasks.reduce((a, t) => a + (t.estimatedMinutes || 0), 0);
  const totalActual = completed.reduce((a, t) => a + (t.actualMinutes || t.estimatedMinutes || 0), 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const taskData = {
      title: form.title,
      category: form.category,
      priority: form.priority,
      estimatedMinutes: form.estimatedMinutes ? parseInt(form.estimatedMinutes) : undefined,
      completed: false,
      date: form.date,
      isTopPriority: form.isTopPriority,
      isMustWin: form.isMustWin,
      tags: [],
      notes: form.notes || undefined,
      subject: form.subject as any || undefined,
    };
    if (editingTask) {
      updateTask(editingTask.id, taskData);
      setEditingTask(null);
    } else {
      addTask(taskData);
    }
    setForm(defaultForm(selectedDate));
    setModalOpen(false);
  };

  const openEdit = (task: Task) => {
    setEditingTask(task);
    setForm({
      title: task.title,
      category: task.category,
      priority: task.priority,
      estimatedMinutes: task.estimatedMinutes?.toString() || '',
      isTopPriority: task.isTopPriority,
      isMustWin: task.isMustWin,
      subject: task.subject || '',
      notes: task.notes || '',
      date: task.date,
    });
    setModalOpen(true);
  };

  const rescheduleToTomorrow = (id: string) => {
    const tomorrow = format(new Date(Date.now() + 86400000), 'yyyy-MM-dd');
    updateTask(id, { date: tomorrow });
  };

  const TaskItem: React.FC<{ task: Task; showReschedule?: boolean }> = ({ task, showReschedule }) => (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: 10,
      padding: '12px 14px',
      background: task.completed ? 'rgba(16,185,129,0.06)' : 'rgba(255,255,255,0.03)',
      border: `1px solid ${task.isMustWin ? 'rgba(124,58,237,0.3)' : task.completed ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.06)'}`,
      borderRadius: 10, marginBottom: 6,
      transition: 'all 0.2s',
      position: 'relative',
    }}>
      {task.isMustWin && !task.completed && (
        <div style={{
          position: 'absolute', top: -1, left: 0, right: 0, height: 2,
          background: 'linear-gradient(90deg, #7c3aed, #4f46e5)',
          borderRadius: '10px 10px 0 0',
        }} />
      )}
      <div
        onClick={() => toggleTask(task.id)}
        style={{
          width: 18, height: 18, borderRadius: 5, flexShrink: 0, marginTop: 1,
          background: task.completed ? 'linear-gradient(135deg, #10b981, #34d399)' : 'transparent',
          border: task.completed ? 'none' : `2px solid ${CATEGORY_COLORS[task.category]}40`,
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 11, color: '#fff', transition: 'all 0.2s',
        }}
      >
        {task.completed && '✓'}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <span style={{
            fontSize: 13, fontWeight: 500,
            color: task.completed ? '#475569' : '#e2e8f0',
            textDecoration: task.completed ? 'line-through' : 'none',
          }}>{task.title}</span>
          {task.isMustWin && <Badge color="violet">⚡ Must Win</Badge>}
          {task.isTopPriority && !task.isMustWin && <Badge color="cyan">Top 3</Badge>}
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
          <span style={{
            fontSize: 10, padding: '1px 6px', borderRadius: 4, fontWeight: 600,
            background: `${CATEGORY_COLORS[task.category]}18`,
            color: CATEGORY_COLORS[task.category],
          }}>{task.category}</span>
          <span style={{
            fontSize: 10, padding: '1px 6px', borderRadius: 4, fontWeight: 600,
            color: PRIORITY_COLORS[task.priority],
          }}>↑ {task.priority}</span>
          {task.estimatedMinutes && (
            <span style={{ fontSize: 10, color: '#475569' }}>~{task.estimatedMinutes}m</span>
          )}
          {task.subject && (
            <span style={{ fontSize: 10, color: '#64748b' }}>{task.subject}</span>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
        {showReschedule && (
          <button
            onClick={() => rescheduleToTomorrow(task.id)}
            style={{
              background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)',
              borderRadius: 5, color: '#fbbf24', cursor: 'pointer', padding: '3px 7px', fontSize: 10,
              fontFamily: 'var(--font-body)',
            }}
          >→ Tmr</button>
        )}
        <button
          onClick={() => openEdit(task)}
          style={{
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 5, color: '#64748b', cursor: 'pointer', padding: '3px 7px', fontSize: 10,
            fontFamily: 'var(--font-body)',
          }}
        >✏️</button>
        <button
          onClick={() => deleteTask(task.id)}
          style={{
            background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.15)',
            borderRadius: 5, color: '#f43f5e', cursor: 'pointer', padding: '3px 7px', fontSize: 10,
            fontFamily: 'var(--font-body)',
          }}
        >✕</button>
      </div>
    </div>
  );

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1300, margin: '0 auto', animation: 'fadeIn 0.4s ease' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{
            margin: 0, fontSize: 24, fontWeight: 700, fontFamily: 'var(--font-display)',
            background: 'linear-gradient(135deg, #a78bfa, #22d3ee)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>Daily Planner</h1>
          <p style={{ margin: '4px 0 0', color: '#475569', fontSize: 13 }}>Plan with intention. Execute with discipline.</p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <input
            type="date"
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
            style={{ width: 150 }}
          />
          <Button onClick={() => { setEditingTask(null); setForm(defaultForm(selectedDate)); setModalOpen(true); }}>
            + Add Task
          </Button>
        </div>
      </div>

      {/* Deep Work Blocks */}
      <Card style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>
          🏗️ Deep Work Blocks
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
          {DEEP_WORK_BLOCKS.map(block => (
            <div
              key={block.id}
              onClick={() => setCompletedBlocks(prev => ({ ...prev, [block.id]: !prev[block.id] }))}
              style={{
                padding: '14px 16px', borderRadius: 12, cursor: 'pointer',
                background: completedBlocks[block.id]
                  ? `${block.color}18`
                  : 'rgba(255,255,255,0.03)',
                border: `1px solid ${completedBlocks[block.id] ? block.color + '40' : 'rgba(255,255,255,0.06)'}`,
                transition: 'all 0.2s',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: 18 }}>{block.icon}</span>
                {completedBlocks[block.id] && (
                  <span style={{ fontSize: 12, color: '#10b981', fontWeight: 600 }}>✓ Done</span>
                )}
              </div>
              <div style={{ fontSize: 13, fontWeight: 600, color: completedBlocks[block.id] ? block.color : '#e2e8f0', marginBottom: 2 }}>
                {block.label}
              </div>
              <div style={{ fontSize: 11, color: '#475569' }}>{block.range} · {block.duration}m</div>
            </div>
          ))}
        </div>
      </Card>

      {/* Summary Bar */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 20 }}>
        {[
          { label: 'Total Tasks', value: dayTasks.length, color: '#7c3aed' },
          { label: 'Completed', value: completed.length, color: '#10b981' },
          { label: 'Completion', value: `${completionPct}%`, color: completionPct >= 70 ? '#10b981' : '#f59e0b' },
          { label: 'Est. Time', value: `${Math.floor(totalEstimated / 60)}h ${totalEstimated % 60}m`, color: '#06b6d4' },
        ].map(s => (
          <div key={s.label} style={{
            padding: '12px 16px',
            background: 'rgba(17,24,39,0.8)',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: 10,
          }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: s.color, fontFamily: 'var(--font-display)' }}>{s.value}</div>
            <div style={{ fontSize: 11, color: '#475569', marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Progress bar */}
      <div style={{ marginBottom: 20 }}>
        <ProgressBar value={completionPct} color="linear-gradient(90deg, #7c3aed, #06b6d4)" height={6} glow showLabel label="Day Completion" />
      </div>

      {/* Carry-overs */}
      {carryOver.length > 0 && selectedDate === today && (
        <Card style={{ marginBottom: 18, borderColor: 'rgba(245,158,11,0.2)', boxShadow: '0 0 16px rgba(245,158,11,0.06)' }}>
          <div style={{ fontSize: 11, color: '#f59e0b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>
            ⏮ Carry-over from Yesterday ({carryOver.length})
          </div>
          {carryOver.map(t => (
            <TaskItem key={t.id} task={t} showReschedule />
          ))}
        </Card>
      )}

      {/* Overdue */}
      {overdue.length > 0 && (
        <Card style={{ marginBottom: 18, borderColor: 'rgba(244,63,94,0.2)' }}>
          <div style={{ fontSize: 11, color: '#f43f5e', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>
            ⚠️ Overdue Tasks ({overdue.length})
          </div>
          {overdue.slice(0, 5).map(t => (
            <TaskItem key={t.id} task={t} showReschedule />
          ))}
        </Card>
      )}

      {/* Two-Column Planner */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* LEFT: Planned */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div style={{
              fontSize: 14, fontWeight: 700, fontFamily: 'var(--font-display)',
              background: 'linear-gradient(135deg, #a78bfa, #7c3aed)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}>📋 Planned ({planned.length})</div>
            <Badge color="violet">{totalEstimated}m planned</Badge>
          </div>
          <div>
            {planned.length === 0 ? (
              <div style={{
                padding: '32px', textAlign: 'center', color: '#374151', fontSize: 13,
                border: '1px dashed rgba(255,255,255,0.06)', borderRadius: 12,
              }}>
                No pending tasks for this day.<br />
                <span style={{ fontSize: 11, color: '#1f2937' }}>Add tasks using the button above.</span>
              </div>
            ) : (
              planned.map(t => <TaskItem key={t.id} task={t} />)
            )}
          </div>
        </div>

        {/* RIGHT: Done */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div style={{
              fontSize: 14, fontWeight: 700, fontFamily: 'var(--font-display)',
              background: 'linear-gradient(135deg, #34d399, #10b981)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}>✅ Completed ({completed.length})</div>
            <Badge color="emerald">{totalActual}m done</Badge>
          </div>
          <div>
            {completed.length === 0 ? (
              <div style={{
                padding: '32px', textAlign: 'center', color: '#374151', fontSize: 13,
                border: '1px dashed rgba(16,185,129,0.1)', borderRadius: 12,
                background: 'rgba(16,185,129,0.03)',
              }}>
                Nothing completed yet.<br />
                <span style={{ fontSize: 11, color: '#1f2937' }}>Check tasks off as you do them.</span>
              </div>
            ) : (
              <>
                {completed.length >= 3 && (
                  <div style={{
                    padding: '10px 14px', marginBottom: 10,
                    background: 'rgba(16,185,129,0.08)',
                    border: '1px solid rgba(16,185,129,0.2)',
                    borderRadius: 10, fontSize: 12, color: '#34d399',
                    display: 'flex', alignItems: 'center', gap: 8,
                  }}>
                    🎉 <strong>{completed.length} tasks completed!</strong> You're building real momentum.
                  </div>
                )}
                {completed.map(t => <TaskItem key={t.id} task={t} />)}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Add / Edit Task Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditingTask(null); }}
        title={editingTask ? 'Edit Task' : 'Add Task'}
      >
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Task Title *</label>
              <input
                placeholder="What do you need to do?"
                value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                required
                autoFocus
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Select
                label="Category"
                value={form.category}
                onChange={v => setForm(f => ({ ...f, category: v as TaskCategory }))}
                options={[
                  { value: 'study', label: '📚 Study' },
                  { value: 'research', label: '🔬 Research' },
                  { value: 'content', label: '🎬 Content' },
                  { value: 'admin', label: '📋 Admin' },
                  { value: 'health', label: '💚 Health' },
                  { value: 'personal', label: '👤 Personal' },
                ]}
              />
              <Select
                label="Priority"
                value={form.priority}
                onChange={v => setForm(f => ({ ...f, priority: v as Priority }))}
                options={[
                  { value: 'critical', label: '🔴 Critical' },
                  { value: 'high', label: '🟠 High' },
                  { value: 'medium', label: '🟣 Medium' },
                  { value: 'low', label: '⚫ Low' },
                ]}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Estimated Minutes</label>
                <input type="number" placeholder="e.g., 90" value={form.estimatedMinutes} onChange={e => setForm(f => ({ ...f, estimatedMinutes: e.target.value }))} min={0} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Date</label>
                <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
              </div>
            </div>

            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Subject (optional)</label>
              <input placeholder="e.g., Quantum Mechanics" value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} />
            </div>

            <div style={{ display: 'flex', gap: 16 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, color: '#94a3b8' }}>
                <input
                  type="checkbox"
                  checked={form.isTopPriority}
                  onChange={e => setForm(f => ({ ...f, isTopPriority: e.target.checked }))}
                  style={{ width: 'auto', accentColor: '#7c3aed' }}
                />
                🎯 Top Priority
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, color: '#94a3b8' }}>
                <input
                  type="checkbox"
                  checked={form.isMustWin}
                  onChange={e => setForm(f => ({ ...f, isMustWin: e.target.checked }))}
                  style={{ width: 'auto', accentColor: '#7c3aed' }}
                />
                ⚡ Must-Win Task
              </label>
            </div>

            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Notes (optional)</label>
              <textarea placeholder="Any details or context..." value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={2} />
            </div>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <Button variant="ghost" type="button" onClick={() => { setModalOpen(false); setEditingTask(null); }}>Cancel</Button>
              <Button type="submit">{editingTask ? 'Update Task' : 'Add Task'}</Button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};
