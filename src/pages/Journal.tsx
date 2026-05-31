import React, { useState } from 'react';
import { format, subDays } from 'date-fns';
import { useStore } from '../store/useStore';
import { Card, Button, Tabs, MoodSelector, Badge } from '../components/ui';
import { PHYSICS_SUBJECTS } from '../types';
import type { PhysicsSubject } from '../types';

const DAILY_PROMPTS = [
  "What was the most intellectually stimulating thing you did today?",
  "What held you back today, and how will you overcome it tomorrow?",
  "What are you genuinely grateful for in your research journey right now?",
  "What decision are you avoiding that you need to make?",
  "How is your energy? What drains you vs. what energizes you?",
];

export const JournalPage: React.FC = () => {
  const { journalEntries, saveJournalEntry } = useStore();
  const [activeTab, setActiveTab] = useState('daily');
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [prompt] = useState(() => DAILY_PROMPTS[new Date().getDay() % DAILY_PROMPTS.length]);

  const todayDaily = journalEntries.find(j => j.date === selectedDate && j.type === 'daily');
  const todayStudy = journalEntries.find(j => j.date === selectedDate && j.type === 'study');

  const [dailyForm, setDailyForm] = useState({
    mood: todayDaily?.mood || 3,
    energy: todayDaily?.energy || 3,
    gratitude: (todayDaily?.gratitude || ['']).join('\n'),
    wins: (todayDaily?.wins || ['']).join('\n'),
    lessons: (todayDaily?.lessons || ['']).join('\n'),
    blockers: (todayDaily?.blockers || ['']).join('\n'),
    reflection: todayDaily?.reflection || '',
    tags: (todayDaily?.tags || []).join(', '),
  });

  const [studyForm, setStudyForm] = useState({
    subject: (todayStudy?.subject || 'Quantum Mechanics') as PhysicsSubject,
    studyUnderstood: todayStudy?.studyUnderstood || '',
    studyConfused: todayStudy?.studyConfused || '',
    derivationsWorked: todayStudy?.derivationsWorked || '',
    derivationsNext: todayStudy?.derivationsNext || '',
    contentIdea: todayStudy?.contentIdea || '',
    revisitTomorrow: todayStudy?.revisitTomorrow || '',
  });

  const handleSaveDaily = () => {
    saveJournalEntry({
      date: selectedDate,
      type: 'daily',
      mood: dailyForm.mood as 1|2|3|4|5,
      energy: dailyForm.energy as 1|2|3|4|5,
      gratitude: dailyForm.gratitude.split('\n').filter(Boolean),
      wins: dailyForm.wins.split('\n').filter(Boolean),
      lessons: dailyForm.lessons.split('\n').filter(Boolean),
      blockers: dailyForm.blockers.split('\n').filter(Boolean),
      reflection: dailyForm.reflection,
      tags: dailyForm.tags.split(',').map(t => t.trim()).filter(Boolean),
    });
  };

  const handleSaveStudy = () => {
    saveJournalEntry({
      date: selectedDate,
      type: 'study',
      subject: studyForm.subject,
      studyUnderstood: studyForm.studyUnderstood,
      studyConfused: studyForm.studyConfused,
      derivationsWorked: studyForm.derivationsWorked,
      derivationsNext: studyForm.derivationsNext,
      contentIdea: studyForm.contentIdea,
      revisitTomorrow: studyForm.revisitTomorrow,
    });
  };

  // Writing streak
  const streak = (() => {
    let s = 0;
    for (let i = 0; i < 60; i++) {
      const d = format(subDays(new Date(), i), 'yyyy-MM-dd');
      if (journalEntries.find(j => j.date === d)) s++;
      else if (i > 0) break;
    }
    return s;
  })();

  // History entries sorted by date
  const historyEntries = [...journalEntries].sort((a, b) => b.date.localeCompare(a.date));

  const SectionLabel: React.FC<{ label: string; color?: string; icon?: string }> = ({ label, color = '#64748b', icon }) => (
    <label style={{
      fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 6,
      textTransform: 'uppercase', letterSpacing: '0.06em', color,
    }}>
      {icon && <span style={{ marginRight: 6 }}>{icon}</span>}
      {label}
    </label>
  );

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1200, margin: '0 auto', animation: 'fadeIn 0.4s ease' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{
            margin: 0, fontSize: 24, fontWeight: 700, fontFamily: 'var(--font-display)',
            background: 'linear-gradient(135deg, #0ea5e9, #a78bfa)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>Journal</h1>
          <p style={{ margin: '4px 0 0', color: '#475569', fontSize: 13 }}>
            Reflect daily. Build clarity. Writing streak: <span style={{ color: '#f59e0b', fontWeight: 600 }}>{streak}🔥</span>
          </p>
        </div>
        <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} style={{ width: 150 }} />
      </div>

      {/* Tabs */}
      <div style={{ marginBottom: 24 }}>
        <Tabs
          tabs={[
            { id: 'daily', label: 'Daily Reflection', icon: '🌙' },
            { id: 'study', label: 'Study Reflection', icon: '⚛️' },
            { id: 'history', label: 'History', icon: '📚' },
          ]}
          active={activeTab}
          onChange={setActiveTab}
        />
      </div>

      {activeTab === 'daily' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          {/* Left Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Mood & Energy */}
            <Card>
              <div style={{ display: 'flex', gap: 24 }}>
                <div style={{ flex: 1 }}>
                  <SectionLabel label="Mood" icon="😊" color="#a78bfa" />
                  <MoodSelector
                    value={dailyForm.mood}
                    onChange={v => setDailyForm(f => ({ ...f, mood: v as 1|2|3|4|5 }))}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <SectionLabel label="Energy" icon="⚡" color="#06b6d4" />
                  <div style={{ display: 'flex', gap: 6 }}>
                    {[1,2,3,4,5].map(v => (
                      <button
                        key={v}
                        onClick={() => setDailyForm(f => ({ ...f, energy: v as 1|2|3|4|5 }))}
                        style={{
                          width: 32, height: 32, borderRadius: 8, cursor: 'pointer', fontSize: 13,
                          fontFamily: 'var(--font-body)', fontWeight: 600,
                          background: dailyForm.energy === v ? 'linear-gradient(135deg, #06b6d4, #0891b2)' : 'rgba(6,182,212,0.06)',
                          border: `1px solid ${dailyForm.energy === v ? '#06b6d4' : 'rgba(6,182,212,0.15)'}`,
                          color: dailyForm.energy === v ? '#fff' : '#06b6d4',
                        }}
                      >{v}</button>
                    ))}
                  </div>
                </div>
              </div>
            </Card>

            {/* Today's Prompt */}
            <Card style={{ background: 'rgba(79,70,229,0.06)', borderColor: 'rgba(79,70,229,0.2)' }}>
              <div style={{ fontSize: 11, color: '#818cf8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
                ✨ Today's Reflection Prompt
              </div>
              <p style={{ margin: 0, fontSize: 13, color: '#94a3b8', fontStyle: 'italic', lineHeight: 1.6 }}>
                "{prompt}"
              </p>
            </Card>

            {/* Gratitude */}
            <Card>
              <SectionLabel label="3 Things I'm Grateful For" icon="🙏" color="#f59e0b" />
              <textarea
                placeholder="One per line..."
                value={dailyForm.gratitude}
                onChange={e => setDailyForm(f => ({ ...f, gratitude: e.target.value }))}
                rows={3}
                style={{ borderLeft: '2px solid rgba(245,158,11,0.4)' }}
              />
            </Card>

            {/* Wins */}
            <Card>
              <SectionLabel label="Today's Wins" icon="🏆" color="#10b981" />
              <textarea
                placeholder="What did I accomplish? (one per line)"
                value={dailyForm.wins}
                onChange={e => setDailyForm(f => ({ ...f, wins: e.target.value }))}
                rows={3}
                style={{ borderLeft: '2px solid rgba(16,185,129,0.4)' }}
              />
            </Card>
          </div>

          {/* Right Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Lessons */}
            <Card>
              <SectionLabel label="Lessons Learned" icon="💡" color="#a78bfa" />
              <textarea
                placeholder="What did I learn today about physics, research, or life?"
                value={dailyForm.lessons}
                onChange={e => setDailyForm(f => ({ ...f, lessons: e.target.value }))}
                rows={3}
                style={{ borderLeft: '2px solid rgba(124,58,237,0.4)' }}
              />
            </Card>

            {/* Blockers */}
            <Card>
              <SectionLabel label="Blockers & Confusions" icon="⚠️" color="#f43f5e" />
              <textarea
                placeholder="What got in my way? What's confusing me?"
                value={dailyForm.blockers}
                onChange={e => setDailyForm(f => ({ ...f, blockers: e.target.value }))}
                rows={3}
                style={{ borderLeft: '2px solid rgba(244,63,94,0.4)' }}
              />
            </Card>

            {/* Free Reflection */}
            <Card>
              <SectionLabel label="Free Reflection" icon="🪞" color="#94a3b8" />
              <textarea
                placeholder="Stream of consciousness, thoughts, realizations..."
                value={dailyForm.reflection}
                onChange={e => setDailyForm(f => ({ ...f, reflection: e.target.value }))}
                rows={5}
              />
            </Card>

            {/* Tags */}
            <Card style={{ padding: '14px 18px' }}>
              <SectionLabel label="Tags" icon="🏷️" color="#64748b" />
              <input
                placeholder="quantum, derivation, breakthrough, difficult..."
                value={dailyForm.tags}
                onChange={e => setDailyForm(f => ({ ...f, tags: e.target.value }))}
              />
            </Card>

            <Button onClick={handleSaveDaily} size="lg" style={{ width: '100%', justifyContent: 'center' }}>
              Save Daily Reflection
            </Button>
          </div>
        </div>
      )}

      {activeTab === 'study' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          {/* Header Card */}
          <div style={{ gridColumn: '1 / -1' }}>
            <Card style={{ background: 'rgba(124,58,237,0.06)', borderColor: 'rgba(124,58,237,0.2)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ fontSize: 32 }}>⚛️</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: '#e2e8f0', marginBottom: 4 }}>
                    Study Reflection Mode
                  </div>
                  <p style={{ margin: 0, fontSize: 12, color: '#64748b' }}>
                    Consolidate your physics understanding. Capture confusions, derivations, content ideas, and what to revisit.
                    This is your scientific learning journal.
                  </p>
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Subject</label>
                  <select
                    value={studyForm.subject}
                    onChange={e => setStudyForm(f => ({ ...f, subject: e.target.value as PhysicsSubject }))}
                    style={{ minWidth: 200 }}
                  >
                    {PHYSICS_SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
            </Card>
          </div>

          {/* Understood — Green */}
          <Card style={{ borderLeft: '3px solid #10b981' }}>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#10b981', marginBottom: 8 }}>
              ✅ What I Understood Today
            </div>
            <textarea
              placeholder="What concepts clicked? What derivations made sense? Be specific about the physics..."
              value={studyForm.studyUnderstood}
              onChange={e => setStudyForm(f => ({ ...f, studyUnderstood: e.target.value }))}
              rows={5}
              style={{ borderLeft: '2px solid rgba(16,185,129,0.3)' }}
            />
          </Card>

          {/* Confused — Rose */}
          <Card style={{ borderLeft: '3px solid #f43f5e' }}>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#f43f5e', marginBottom: 8 }}>
              ❓ What Confused Me
            </div>
            <textarea
              placeholder="What is still unclear? Where did the derivation break down? What do I need to look up?"
              value={studyForm.studyConfused}
              onChange={e => setStudyForm(f => ({ ...f, studyConfused: e.target.value }))}
              rows={5}
              style={{ borderLeft: '2px solid rgba(244,63,94,0.3)' }}
            />
          </Card>

          {/* Derivations — Cyan/Scientific */}
          <Card style={{ borderLeft: '3px solid #06b6d4' }}>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#06b6d4', marginBottom: 8 }}>
              📐 Derivations I Worked Through
            </div>
            <textarea
              placeholder="Which derivations did I attempt or complete? Key steps and insights..."
              value={studyForm.derivationsWorked}
              onChange={e => setStudyForm(f => ({ ...f, derivationsWorked: e.target.value }))}
              rows={5}
              style={{ borderLeft: '2px solid rgba(6,182,212,0.3)', fontFamily: 'monospace' }}
            />
          </Card>

          {/* Derivations Next — Indigo */}
          <Card style={{ borderLeft: '3px solid #818cf8' }}>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#818cf8', marginBottom: 8 }}>
              🔜 What to Derive Next
            </div>
            <textarea
              placeholder="Which derivations should I tackle next? In what order? With what prerequisites?"
              value={studyForm.derivationsNext}
              onChange={e => setStudyForm(f => ({ ...f, derivationsNext: e.target.value }))}
              rows={5}
              style={{ borderLeft: '2px solid rgba(129,140,248,0.3)' }}
            />
          </Card>

          {/* Content Idea — Gold */}
          <Card style={{ borderLeft: '3px solid #f59e0b', background: 'rgba(245,158,11,0.04)' }}>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#f59e0b', marginBottom: 8 }}>
              💡 Content Idea from Today's Study
            </div>
            <textarea
              placeholder="What concept from today's study could become a video, animation, or post? What visual would explain it best?"
              value={studyForm.contentIdea}
              onChange={e => setStudyForm(f => ({ ...f, contentIdea: e.target.value }))}
              rows={4}
              style={{ borderLeft: '2px solid rgba(245,158,11,0.3)' }}
            />
          </Card>

          {/* Revisit Tomorrow */}
          <Card style={{ borderLeft: '3px solid #7c3aed' }}>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#7c3aed', marginBottom: 8 }}>
              🔄 Revisit Tomorrow
            </div>
            <textarea
              placeholder="What specific concept, problem, or derivation must I revisit first thing tomorrow?"
              value={studyForm.revisitTomorrow}
              onChange={e => setStudyForm(f => ({ ...f, revisitTomorrow: e.target.value }))}
              rows={4}
              style={{ borderLeft: '2px solid rgba(124,58,237,0.3)' }}
            />
          </Card>

          <div style={{ gridColumn: '1 / -1' }}>
            <Button onClick={handleSaveStudy} size="lg" style={{ width: '100%', justifyContent: 'center' }}>
              ⚛️ &nbsp; Save Study Reflection
            </Button>
          </div>
        </div>
      )}

      {activeTab === 'history' && (
        <div>
          <div style={{ fontSize: 13, color: '#475569', marginBottom: 16 }}>
            {historyEntries.length} journal entries total
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {historyEntries.slice(0, 20).map(entry => (
              <Card key={entry.id} style={{ padding: '16px 20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 16 }}>{entry.type === 'study' ? '⚛️' : '🪞'}</span>
                    <span style={{ fontSize: 14, fontWeight: 600, color: '#e2e8f0' }}>{entry.date}</span>
                    <Badge color={entry.type === 'study' ? 'violet' : 'cyan'}>
                      {entry.type === 'study' ? 'Study Reflection' : 'Daily Reflection'}
                    </Badge>
                    {entry.subject && <Badge color="indigo">{entry.subject}</Badge>}
                  </div>
                  {entry.mood && (
                    <span style={{ fontSize: 18 }}>
                      {['', '😔', '😐', '🙂', '😊', '🤩'][entry.mood]}
                    </span>
                  )}
                </div>
                {entry.type === 'daily' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {entry.wins && entry.wins.length > 0 && (
                      <div style={{ fontSize: 12, color: '#10b981' }}>
                        🏆 <strong>Wins:</strong> {entry.wins.slice(0, 2).join(' · ')}
                      </div>
                    )}
                    {entry.blockers && entry.blockers.length > 0 && (
                      <div style={{ fontSize: 12, color: '#f43f5e' }}>
                        ⚠️ <strong>Blockers:</strong> {entry.blockers.slice(0, 1).join('')}
                      </div>
                    )}
                    {entry.reflection && (
                      <div style={{ fontSize: 12, color: '#64748b', fontStyle: 'italic', lineHeight: 1.5 }}>
                        "{entry.reflection.slice(0, 120)}{entry.reflection.length > 120 ? '...' : ''}"
                      </div>
                    )}
                  </div>
                )}
                {entry.type === 'study' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {entry.studyUnderstood && (
                      <div style={{ fontSize: 12, color: '#10b981' }}>
                        ✅ <strong>Understood:</strong> {entry.studyUnderstood.slice(0, 100)}...
                      </div>
                    )}
                    {entry.studyConfused && (
                      <div style={{ fontSize: 12, color: '#f43f5e' }}>
                        ❓ <strong>Confused:</strong> {entry.studyConfused.slice(0, 100)}...
                      </div>
                    )}
                    {entry.contentIdea && (
                      <div style={{ fontSize: 12, color: '#f59e0b' }}>
                        💡 <strong>Content Idea:</strong> {entry.contentIdea.slice(0, 100)}
                      </div>
                    )}
                  </div>
                )}
              </Card>
            ))}
            {historyEntries.length === 0 && (
              <div style={{ textAlign: 'center', padding: '48px', color: '#374151' }}>
                <div style={{ fontSize: 32, marginBottom: 12 }}>📖</div>
                No journal entries yet. Start reflecting today.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
