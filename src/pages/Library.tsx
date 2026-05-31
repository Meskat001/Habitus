import React, { useState, useMemo } from 'react';
import { useStore } from '../store/useStore';
import { Card, Button, Modal, ProgressBar, StarRating } from '../components/ui';
import { PHYSICS_SUBJECTS } from '../types';
import type { LibraryType, PhysicsSubject } from '../types';

const TYPE_ICONS: Record<LibraryType, string> = {
  book: '📚', paper: '📄', article: '📰', video: '🎬', course: '🎓', resource: '🔗',
};

const TYPE_COLORS: Record<LibraryType, string> = {
  book: '#7c3aed', paper: '#06b6d4', article: '#10b981',
  video: '#f59e0b', course: '#ec4899', resource: '#64748b',
};

const STATUS_TABS = [
  { id: 'all', label: 'All Items' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'planned', label: 'Planned' },
  { id: 'completed', label: 'Completed' },
];

export const LibraryPage: React.FC = () => {
  const { libraryItems, addLibraryItem, updateLibraryItem, deleteLibraryItem } = useStore();
  const [activeStatus, setActiveStatus] = useState('all');
  const [activeSubject, setActiveSubject] = useState<PhysicsSubject | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: '', author: '', type: 'book' as LibraryType, url: '',
    category: 'study' as 'study' | 'research' | 'content' | 'admin' | 'health' | 'personal',
    subjects: [] as PhysicsSubject[], estimatedMinutes: '', progressMinutes: '',
    notes: '', rating: 0, keyTakeaways: '',
    status: 'planned' as 'planned' | 'in_progress' | 'completed' | 'dropped', tags: '',
  });

  const resetForm = () => setForm({
    title: '', author: '', type: 'book', url: '', category: 'study',
    subjects: [], estimatedMinutes: '', progressMinutes: '',
    notes: '', rating: 0, keyTakeaways: '', status: 'planned', tags: '',
  });

  const filteredItems = useMemo(() => {
    return libraryItems.filter(item => {
      const matchStatus = activeStatus === 'all' || item.status === activeStatus;
      const matchSubject = activeSubject === 'all' || item.subjects.includes(activeSubject);
      const matchSearch = !searchQuery || 
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.author || '').toLowerCase().includes(searchQuery.toLowerCase());
      return matchStatus && matchSubject && matchSearch;
    });
  }, [libraryItems, activeStatus, activeSubject, searchQuery]);

  const stats = {
    inProgress: libraryItems.filter(i => i.status === 'in_progress').length,
    completed: libraryItems.filter(i => i.status === 'completed').length,
    planned: libraryItems.filter(i => i.status === 'planned').length,
    totalHours: Math.round(libraryItems.reduce((a, i) => a + (i.progressMinutes || 0), 0) / 60),
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      title: form.title, author: form.author || undefined, type: form.type,
      url: form.url || undefined, category: form.category, subjects: form.subjects,
      estimatedMinutes: form.estimatedMinutes ? parseInt(form.estimatedMinutes) : undefined,
      progressMinutes: form.progressMinutes ? parseInt(form.progressMinutes) : 0,
      notes: form.notes || undefined, rating: form.rating as 1|2|3|4|5 || undefined,
      keyTakeaways: form.keyTakeaways || undefined, status: form.status,
      tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
    };
    if (editId) {
      updateLibraryItem(editId, data);
      setEditId(null);
    } else {
      addLibraryItem(data);
    }
    resetForm();
    setModalOpen(false);
  };

  const openEdit = (id: string) => {
    const item = libraryItems.find(i => i.id === id);
    if (!item) return;
    setEditId(id);
    setForm({
      title: item.title, author: item.author || '', type: item.type, url: item.url || '',
      category: item.category, subjects: item.subjects,
      estimatedMinutes: item.estimatedMinutes?.toString() || '',
      progressMinutes: item.progressMinutes?.toString() || '',
      notes: item.notes || '', rating: item.rating || 0, keyTakeaways: item.keyTakeaways || '',
      status: item.status, tags: item.tags.join(', '),
    });
    setModalOpen(true);
  };

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1300, margin: '0 auto', animation: 'fadeIn 0.4s ease' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{
            margin: 0, fontSize: 24, fontWeight: 700, fontFamily: 'var(--font-display)',
            background: 'linear-gradient(135deg, #10b981, #06b6d4)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>Learning Library</h1>
          <p style={{ margin: '4px 0 0', color: '#475569', fontSize: 13 }}>
            Books · Papers · Courses · Videos · Resources
          </p>
        </div>
        <Button onClick={() => { setEditId(null); resetForm(); setModalOpen(true); }}>+ Add Item</Button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 24 }}>
        {[
          { label: 'In Progress', value: stats.inProgress, color: '#7c3aed', icon: '📖' },
          { label: 'Completed', value: stats.completed, color: '#10b981', icon: '✅' },
          { label: 'Planned', value: stats.planned, color: '#f59e0b', icon: '📋' },
          { label: 'Hours Logged', value: `${stats.totalHours}h`, color: '#06b6d4', icon: '⏱️' },
        ].map(s => (
          <div key={s.label} style={{
            padding: '14px 18px', background: `${s.color}10`,
            border: `1px solid ${s.color}25`, borderRadius: 12,
          }}>
            <div style={{ fontSize: 24, marginBottom: 4 }}>{s.icon}</div>
            <div style={{ fontSize: 24, fontWeight: 700, color: s.color, fontFamily: 'var(--font-display)' }}>{s.value}</div>
            <div style={{ fontSize: 11, color: '#475569' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          placeholder="Search books, papers, authors..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          style={{ maxWidth: 280 }}
        />
        <div style={{ display: 'flex', gap: 6 }}>
          {STATUS_TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveStatus(tab.id)}
              style={{
                padding: '6px 12px', borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 500,
                fontFamily: 'var(--font-body)', transition: 'all 0.2s',
                background: activeStatus === tab.id ? 'rgba(124,58,237,0.2)' : 'rgba(255,255,255,0.04)',
                border: `1px solid ${activeStatus === tab.id ? 'rgba(124,58,237,0.4)' : 'rgba(255,255,255,0.08)'}`,
                color: activeStatus === tab.id ? '#a78bfa' : '#64748b',
              }}
            >{tab.label}</button>
          ))}
        </div>
      </div>

      {/* Subject filters */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 20, flexWrap: 'wrap' }}>
        <button
          onClick={() => setActiveSubject('all')}
          style={{
            padding: '4px 10px', borderRadius: '99px', cursor: 'pointer', fontSize: 11, fontWeight: 600,
            fontFamily: 'var(--font-body)',
            background: activeSubject === 'all' ? 'rgba(124,58,237,0.2)' : 'rgba(255,255,255,0.04)',
            border: `1px solid ${activeSubject === 'all' ? 'rgba(124,58,237,0.4)' : 'rgba(255,255,255,0.06)'}`,
            color: activeSubject === 'all' ? '#a78bfa' : '#475569',
          }}
        >All Subjects</button>
        {PHYSICS_SUBJECTS.slice(0, 10).map(s => (
          <button
            key={s}
            onClick={() => setActiveSubject(s)}
            style={{
              padding: '4px 10px', borderRadius: '99px', cursor: 'pointer', fontSize: 11, fontWeight: 500,
              fontFamily: 'var(--font-body)',
              background: activeSubject === s ? 'rgba(6,182,212,0.15)' : 'rgba(255,255,255,0.03)',
              border: `1px solid ${activeSubject === s ? 'rgba(6,182,212,0.3)' : 'rgba(255,255,255,0.06)'}`,
              color: activeSubject === s ? '#22d3ee' : '#374151',
            }}
          >{s}</button>
        ))}
      </div>

      {/* Library Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 14 }}>
        {filteredItems.map(item => {
          const progress = item.estimatedMinutes && item.progressMinutes
            ? Math.min(100, Math.round((item.progressMinutes / item.estimatedMinutes) * 100))
            : 0;
          const color = TYPE_COLORS[item.type];

          return (
            <Card key={item.id} style={{ padding: '16px 18px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 12 }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 11, flexShrink: 0,
                  background: `${color}15`, border: `1px solid ${color}30`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20,
                }}>{TYPE_ICONS[item.type]}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: '#f1f5f9', marginBottom: 2, lineHeight: 1.3 }}>
                    {item.title}
                  </div>
                  {item.author && (
                    <div style={{ fontSize: 11, color: '#64748b' }}>{item.author}</div>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                  <button onClick={() => openEdit(item.id)} style={{
                    background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.15)',
                    borderRadius: 6, color: '#a78bfa', cursor: 'pointer', padding: '3px 7px', fontSize: 11,
                    fontFamily: 'var(--font-body)',
                  }}>✏️</button>
                  <button onClick={() => deleteLibraryItem(item.id)} style={{
                    background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.15)',
                    borderRadius: 6, color: '#f43f5e', cursor: 'pointer', padding: '3px 7px', fontSize: 11,
                    fontFamily: 'var(--font-body)',
                  }}>✕</button>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                <span style={{
                  fontSize: 10, padding: '2px 8px', borderRadius: '99px', fontWeight: 600,
                  background: `${color}15`, color: color, border: `1px solid ${color}30`,
                }}>{item.type}</span>
                <span style={{
                  fontSize: 10, padding: '2px 8px', borderRadius: '99px', fontWeight: 600,
                  background: item.status === 'completed' ? 'rgba(16,185,129,0.12)' : item.status === 'in_progress' ? 'rgba(124,58,237,0.12)' : 'rgba(100,116,139,0.12)',
                  color: item.status === 'completed' ? '#34d399' : item.status === 'in_progress' ? '#a78bfa' : '#64748b',
                }}>{item.status.replace('_', ' ')}</span>
                {item.subjects.slice(0, 2).map(s => (
                  <span key={s} style={{ fontSize: 10, color: '#475569', padding: '2px 6px', background: 'rgba(255,255,255,0.04)', borderRadius: 4 }}>{s}</span>
                ))}
              </div>

              {item.estimatedMinutes && (
                <div style={{ marginBottom: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#475569', marginBottom: 4 }}>
                    <span>{Math.floor((item.progressMinutes || 0) / 60)}h / {Math.floor(item.estimatedMinutes / 60)}h</span>
                    <span style={{ fontWeight: 600, color: '#7c3aed' }}>{progress}%</span>
                  </div>
                  <ProgressBar value={progress} color={color} height={4} glow />
                </div>
              )}

              {item.rating && (
                <div style={{ marginBottom: 6 }}>
                  <StarRating value={item.rating} />
                </div>
              )}

              {item.notes && (
                <div style={{ fontSize: 11, color: '#64748b', fontStyle: 'italic', lineHeight: 1.5, borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: 8, marginTop: 6 }}>
                  {item.notes.slice(0, 100)}{item.notes.length > 100 ? '...' : ''}
                </div>
              )}

              {item.keyTakeaways && item.status === 'completed' && (
                <div style={{
                  marginTop: 8, padding: '8px 10px',
                  background: 'rgba(16,185,129,0.06)', borderRadius: 8, borderLeft: '2px solid #10b981',
                  fontSize: 11, color: '#94a3b8',
                }}>
                  💡 {item.keyTakeaways.slice(0, 120)}
                </div>
              )}

              {item.url && (
                <div style={{ marginTop: 8 }}>
                  <a
                    href={item.url} target="_blank" rel="noopener noreferrer"
                    style={{ fontSize: 11, color: '#06b6d4', textDecoration: 'none' }}
                  >🔗 Open Resource</a>
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {filteredItems.length === 0 && (
        <div style={{ textAlign: 'center', padding: '64px', color: '#374151' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>📚</div>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#475569' }}>
            {searchQuery ? 'No results found' : 'Your library is empty'}
          </div>
          <div style={{ fontSize: 12, color: '#374151', marginTop: 6 }}>
            Add books, papers, and resources to track your learning.
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditId(null); resetForm(); }}
        title={editId ? 'Edit Library Item' : 'Add to Library'}
        width={600}
      >
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Title *</label>
              <input placeholder="Title of the book, paper, or resource" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required autoFocus />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Author</label>
                <input placeholder="Author or creator" value={form.author} onChange={e => setForm(f => ({ ...f, author: e.target.value }))} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Type</label>
                <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value as LibraryType }))}>
                  <option value="book">📚 Book</option>
                  <option value="paper">📄 Paper</option>
                  <option value="article">📰 Article</option>
                  <option value="video">🎬 Video</option>
                  <option value="course">🎓 Course</option>
                  <option value="resource">🔗 Resource</option>
                </select>
              </div>
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Subjects</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {PHYSICS_SUBJECTS.slice(0, 12).map(s => (
                  <button
                    key={s} type="button"
                    onClick={() => setForm(f => ({
                      ...f,
                      subjects: f.subjects.includes(s) ? f.subjects.filter(x => x !== s) : [...f.subjects, s],
                    }))}
                    style={{
                      padding: '3px 10px', borderRadius: '99px', cursor: 'pointer', fontSize: 11,
                      fontFamily: 'var(--font-body)', fontWeight: 500,
                      background: form.subjects.includes(s) ? 'rgba(6,182,212,0.2)' : 'rgba(255,255,255,0.04)',
                      border: `1px solid ${form.subjects.includes(s) ? 'rgba(6,182,212,0.4)' : 'rgba(255,255,255,0.08)'}`,
                      color: form.subjects.includes(s) ? '#22d3ee' : '#475569',
                    }}
                  >{s}</button>
                ))}
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Est. Minutes</label>
                <input type="number" placeholder="Total reading time" value={form.estimatedMinutes} onChange={e => setForm(f => ({ ...f, estimatedMinutes: e.target.value }))} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Progress (min)</label>
                <input type="number" placeholder="Time spent so far" value={form.progressMinutes} onChange={e => setForm(f => ({ ...f, progressMinutes: e.target.value }))} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Status</label>
                <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as 'planned'|'in_progress'|'completed'|'dropped' }))}>
                  <option value="planned">Planned</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="dropped">Dropped</option>
                </select>
              </div>
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>URL</label>
              <input placeholder="Link to paper, video, or resource" value={form.url} onChange={e => setForm(f => ({ ...f, url: e.target.value }))} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Notes</label>
              <textarea placeholder="Why I added this, initial impressions..." value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={2} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#10b981', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Key Takeaways (for completed items)</label>
              <textarea placeholder="Main things I learned..." value={form.keyTakeaways} onChange={e => setForm(f => ({ ...f, keyTakeaways: e.target.value }))} rows={2} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Rating</label>
              <StarRating value={form.rating} onChange={v => setForm(f => ({ ...f, rating: v }))} />
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <Button variant="ghost" type="button" onClick={() => { setModalOpen(false); setEditId(null); }}>Cancel</Button>
              <Button type="submit">{editId ? 'Update' : 'Add to Library'}</Button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};
