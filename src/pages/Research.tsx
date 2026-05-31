import React, { useState } from 'react';
import { format } from 'date-fns';
import { useStore } from '../store/useStore';
import { Card, Button, Badge, Modal, Tabs, ProgressBar, StatCard } from '../components/ui';
import { PHYSICS_SUBJECTS, RESEARCH_STAGES, CONTENT_STAGES } from '../types';
import type {
  PhysicsSubject, SessionType, ResearchStage, ContentStage, Status,
  Priority, Platform, ResearchProject, ContentProject,
} from '../types';

const STAGE_LABELS: Record<ResearchStage, string> = {
  literature_review: 'Literature Review', structure_design: 'Structure Design',
  geometry_optimization: 'Geometry Opt.', band_structure: 'Band Structure',
  dos_analysis: 'DOS Analysis', optical_properties: 'Optical Properties',
  phonon_calculation: 'Phonon Calc.', thermoelectric: 'Thermoelectric',
  writing: 'Writing', revision: 'Revision', submitted: 'Submitted', published: 'Published',
};

const CONTENT_STAGE_LABELS: Record<ContentStage, string> = {
  idea: 'Idea', outline: 'Outline', script: 'Script', animation: 'Animation',
  recording: 'Recording', editing: 'Editing', thumbnail: 'Thumbnail',
  scheduled: 'Scheduled', published: 'Published',
};

const STAGE_COLORS: Partial<Record<ResearchStage, string>> = {
  literature_review: '#7c3aed', structure_design: '#4f46e5', geometry_optimization: '#06b6d4',
  band_structure: '#0ea5e9', dos_analysis: '#10b981', optical_properties: '#34d399',
  phonon_calculation: '#f59e0b', thermoelectric: '#f97316', writing: '#ec4899',
  revision: '#a78bfa', submitted: '#22d3ee', published: '#10b981',
};

const CONTENT_COLORS: Partial<Record<ContentStage, string>> = {
  idea: '#7c3aed', outline: '#4f46e5', script: '#06b6d4', animation: '#0ea5e9',
  recording: '#10b981', editing: '#34d399', thumbnail: '#f59e0b',
  scheduled: '#f97316', published: '#10b981',
};

export const ResearchPage: React.FC = () => {
  const {
    studySessions, addStudySession, conceptNotes, addConceptNote, deleteConceptNote,
    researchProjects, addResearchProject, updateResearchProject, advanceResearchStage, deleteResearchProject,
    contentProjects, addContentProject, updateContentProject, advanceContentStage, deleteContentProject,
  } = useStore();
  const [activeTab, setActiveTab] = useState('sessions');

  // Study Sessions state
  const [sessionModal, setSessionModal] = useState(false);
  const [sessionForm, setSessionForm] = useState({
    subject: 'Quantum Mechanics' as PhysicsSubject,
    topic: '', durationMinutes: 60, type: 'deep_work' as SessionType,
    quality: 4 as 1|2|3|4|5, distractions: 0, notes: '',
    date: format(new Date(), 'yyyy-MM-dd'),
  });

  // Concept Notes state
  const [noteModal, setNoteModal] = useState(false);
  const [noteForm, setNoteForm] = useState({
    subject: 'Quantum Mechanics' as PhysicsSubject,
    topic: '', understood: '', confused: '',
    derivationSteps: '', contentIdea: '', derivationNext: '',
    tags: '', date: format(new Date(), 'yyyy-MM-dd'),
  });

  // Research Projects state
  const [researchModal, setResearchModal] = useState(false);
  const [editResearch, setEditResearch] = useState<ResearchProject | null>(null);
  const [researchForm, setResearchForm] = useState({
    title: '', material: '', description: '', currentStage: 'literature_review' as ResearchStage,
    simulationNotes: '', blocker: '', nextAction: '', targetJournal: '',
    status: 'active' as Status, priority: 'high' as Priority,
    linkedGoalId: '', tags: '',
  });

  // Content Projects state
  const [contentModal, setContentModal] = useState(false);
  const [editContent, setEditContent] = useState<ContentProject | null>(null);
  const [contentForm, setContentForm] = useState({
    title: '', concept: '', platform: 'youtube' as Platform,
    currentStage: 'idea' as ContentStage, scriptNotes: '', animationNotes: '',
    targetDate: '', status: 'active' as Status, priority: 'medium' as Priority, tags: '',
  });

  const today = format(new Date(), 'yyyy-MM-dd');
  const todaySessions = studySessions.filter(s => s.date === today);
  const todayMinutes = todaySessions.reduce((a, s) => a + s.durationMinutes, 0);

  // By subject stats
  const subjectTotals: Record<string, number> = {};
  studySessions.slice(0, 100).forEach(s => {
    subjectTotals[s.subject] = (subjectTotals[s.subject] || 0) + s.durationMinutes;
  });

  const handleAddSession = (e: React.FormEvent) => {
    e.preventDefault();
    addStudySession({ ...sessionForm, linkedGoalId: undefined });
    setSessionForm({ subject: 'Quantum Mechanics', topic: '', durationMinutes: 60, type: 'deep_work', quality: 4, distractions: 0, notes: '', date: today });
    setSessionModal(false);
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    addConceptNote({
      ...noteForm,
      tags: noteForm.tags.split(',').map(t => t.trim()).filter(Boolean),
    });
    setNoteModal(false);
    setNoteForm({ subject: 'Quantum Mechanics', topic: '', understood: '', confused: '', derivationSteps: '', contentIdea: '', derivationNext: '', tags: '', date: today });
  };

  const handleAddResearch = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      ...researchForm,
      completedStages: [] as ResearchStage[],
      linkedPaperIds: [],
      linkedGoalId: researchForm.linkedGoalId || undefined,
      blocker: researchForm.blocker || undefined,
      tags: researchForm.tags.split(',').map(t => t.trim()).filter(Boolean),
    };
    if (editResearch) {
      updateResearchProject(editResearch.id, data);
      setEditResearch(null);
    } else {
      addResearchProject(data);
    }
    setResearchModal(false);
    setResearchForm({ title: '', material: '', description: '', currentStage: 'literature_review', simulationNotes: '', blocker: '', nextAction: '', targetJournal: '', status: 'active', priority: 'high', linkedGoalId: '', tags: '' });
  };

  const handleAddContent = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      ...contentForm,
      completedStages: [] as ContentStage[],
      tags: contentForm.tags.split(',').map(t => t.trim()).filter(Boolean),
      targetDate: contentForm.targetDate || undefined,
    };
    if (editContent) {
      updateContentProject(editContent.id, data);
      setEditContent(null);
    } else {
      addContentProject(data);
    }
    setContentModal(false);
    setContentForm({ title: '', concept: '', platform: 'youtube', currentStage: 'idea', scriptNotes: '', animationNotes: '', targetDate: '', status: 'active', priority: 'medium', tags: '' });
  };

  const openEditResearch = (p: ResearchProject) => {
    setEditResearch(p);
    setResearchForm({
      title: p.title, material: p.material, description: p.description,
      currentStage: p.currentStage, simulationNotes: p.simulationNotes,
      blocker: p.blocker || '', nextAction: p.nextAction, targetJournal: p.targetJournal || '',
      status: p.status, priority: p.priority, linkedGoalId: p.linkedGoalId || '',
      tags: p.tags.join(', '),
    });
    setResearchModal(true);
  };

  const openEditContent = (p: ContentProject) => {
    setEditContent(p);
    setContentForm({
      title: p.title, concept: p.concept, platform: p.platform,
      currentStage: p.currentStage, scriptNotes: p.scriptNotes || '',
      animationNotes: p.animationNotes || '', targetDate: p.targetDate || '',
      status: p.status, priority: p.priority, tags: p.tags.join(', '),
    });
    setContentModal(true);
  };

  // Research project pipeline progress
  const ResearchPipeline: React.FC<{ project: ResearchProject }> = ({ project }) => {
    const stageIndex = RESEARCH_STAGES.indexOf(project.currentStage);
    const progress = Math.round(((project.completedStages.length) / RESEARCH_STAGES.length) * 100);

    return (
      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, marginBottom: 14 }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#f1f5f9', marginBottom: 4 }}>{project.title}</div>
            <div style={{ fontSize: 12, color: '#06b6d4', fontWeight: 600, marginBottom: 6 }}>⚗️ {project.material}</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <Badge color="violet">{project.status}</Badge>
              <Badge color="gold">{project.priority}</Badge>
              {project.targetJournal && <Badge color="cyan">→ {project.targetJournal}</Badge>}
            </div>
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
            <Button size="sm" variant="secondary" onClick={() => openEditResearch(project)}>Edit</Button>
            <Button size="sm" variant="danger" onClick={() => deleteResearchProject(project.id)}>Del</Button>
          </div>
        </div>

        {/* Progress pipeline */}
        <div style={{ marginBottom: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#64748b', marginBottom: 6 }}>
            <span>Pipeline Progress</span>
            <span style={{ fontWeight: 600, color: '#a78bfa' }}>{progress}% ({project.completedStages.length}/{RESEARCH_STAGES.length} stages)</span>
          </div>
          <div style={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            {RESEARCH_STAGES.map((stage, i) => {
              const isDone = project.completedStages.includes(stage);
              const isCurrent = stage === project.currentStage;
              const color = STAGE_COLORS[stage] || '#7c3aed';
              return (
                <div
                  key={stage}
                  onClick={() => isCurrent && advanceResearchStage(project.id, RESEARCH_STAGES[i + 1] || stage)}
                  title={`${STAGE_LABELS[stage]}${isCurrent ? ' (click to advance)' : ''}`}
                  style={{
                    flex: 1, minWidth: 36, height: 8, borderRadius: 4,
                    background: isDone ? color : isCurrent ? `${color}60` : 'rgba(255,255,255,0.06)',
                    cursor: isCurrent ? 'pointer' : 'default',
                    border: isCurrent ? `1px solid ${color}` : 'none',
                    transition: 'all 0.2s',
                  }}
                />
              );
            })}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#374151', marginTop: 4 }}>
            <span>Lit Review</span>
            <span style={{ color: STAGE_COLORS[project.currentStage] || '#7c3aed', fontWeight: 600 }}>
              → {STAGE_LABELS[project.currentStage]}
            </span>
            <span>Published</span>
          </div>
        </div>

        {/* Advance stage buttons */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
          {RESEARCH_STAGES.slice(0, Math.min(stageIndex + 3, RESEARCH_STAGES.length)).map(stage => {
            const isCurrent = stage === project.currentStage;
            const isDone = project.completedStages.includes(stage);
            if (isDone) return null;
            const color = STAGE_COLORS[stage] || '#7c3aed';
            return (
              <button
                key={stage}
                onClick={() => advanceResearchStage(project.id, stage)}
                style={{
                  padding: '4px 10px', borderRadius: 7, cursor: 'pointer', fontSize: 11, fontWeight: 600,
                  fontFamily: 'var(--font-body)', transition: 'all 0.2s',
                  background: isCurrent ? `${color}25` : 'transparent',
                  border: `1px solid ${isCurrent ? color : 'rgba(255,255,255,0.08)'}`,
                  color: isCurrent ? color : '#475569',
                }}
              >
                {isCurrent ? '▶ ' : ''}{STAGE_LABELS[stage]}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {project.nextAction && (
            <div style={{
              padding: '10px 12px', background: 'rgba(16,185,129,0.06)',
              border: '1px solid rgba(16,185,129,0.15)', borderRadius: 8,
            }}>
              <div style={{ fontSize: 10, color: '#10b981', fontWeight: 700, marginBottom: 4 }}>NEXT ACTION</div>
              <div style={{ fontSize: 12, color: '#94a3b8' }}>{project.nextAction}</div>
            </div>
          )}
          {project.blocker && (
            <div style={{
              padding: '10px 12px', background: 'rgba(244,63,94,0.06)',
              border: '1px solid rgba(244,63,94,0.15)', borderRadius: 8,
            }}>
              <div style={{ fontSize: 10, color: '#f43f5e', fontWeight: 700, marginBottom: 4 }}>⚠️ BLOCKER</div>
              <div style={{ fontSize: 12, color: '#94a3b8' }}>{project.blocker}</div>
            </div>
          )}
        </div>

        {project.simulationNotes && (
          <div style={{
            marginTop: 10, padding: '10px 12px', background: 'rgba(6,182,212,0.05)',
            border: '1px solid rgba(6,182,212,0.1)', borderRadius: 8,
            borderLeft: '2px solid #06b6d4',
          }}>
            <div style={{ fontSize: 10, color: '#06b6d4', fontWeight: 700, marginBottom: 4 }}>SIMULATION NOTES</div>
            <div style={{ fontSize: 12, color: '#64748b', fontFamily: 'monospace', lineHeight: 1.6 }}>{project.simulationNotes}</div>
          </div>
        )}
      </Card>
    );
  };

  // Content pipeline card
  const ContentCard: React.FC<{ project: ContentProject }> = ({ project }) => {
    const stageIdx = CONTENT_STAGES.indexOf(project.currentStage);
    const progress = Math.round((project.completedStages.length / CONTENT_STAGES.length) * 100);

    return (
      <Card style={{ marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 12 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#f1f5f9', marginBottom: 4 }}>{project.title}</div>
            <div style={{ fontSize: 12, color: '#64748b', marginBottom: 8 }}>{project.concept}</div>
            <div style={{ display: 'flex', gap: 6 }}>
              <Badge color={project.platform === 'youtube' ? 'rose' : project.platform === 'instagram' ? 'gold' : 'cyan'}>
                {project.platform === 'youtube' ? '▶ YouTube' : project.platform === 'instagram' ? '📸 IG' : '📘 FB'}
              </Badge>
              <Badge color="violet">{project.status}</Badge>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 4 }}>
            <Button size="sm" variant="secondary" onClick={() => openEditContent(project)}>Edit</Button>
            <Button size="sm" variant="danger" onClick={() => deleteContentProject(project.id)}>Del</Button>
          </div>
        </div>

        {/* Stage pills */}
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 8 }}>
          {CONTENT_STAGES.map((stage) => {
            const isDone = project.completedStages.includes(stage);
            const isCurrent = stage === project.currentStage;
            const color = CONTENT_COLORS[stage] || '#7c3aed';
            return (
              <button
                key={stage}
                onClick={() => advanceContentStage(project.id, stage)}
                style={{
                  padding: '3px 8px', borderRadius: 6, cursor: 'pointer', fontSize: 11, fontWeight: 600,
                  fontFamily: 'var(--font-body)', transition: 'all 0.2s',
                  background: isDone ? color : isCurrent ? `${color}30` : 'rgba(255,255,255,0.04)',
                  border: `1px solid ${isDone || isCurrent ? color + '60' : 'rgba(255,255,255,0.06)'}`,
                  color: isDone ? '#fff' : isCurrent ? color : '#374151',
                  textDecoration: isDone ? 'line-through' : 'none',
                }}
              >
                {CONTENT_STAGE_LABELS[stage]}
              </button>
            );
          })}
        </div>

        <div style={{ fontSize: 11, color: '#475569' }}>
          Progress: {progress}% · Stage {stageIdx + 1}/{CONTENT_STAGES.length}: {CONTENT_STAGE_LABELS[project.currentStage]}
          {project.targetDate && ` · Target: ${project.targetDate}`}
        </div>
      </Card>
    );
  };

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1300, margin: '0 auto', animation: 'fadeIn 0.4s ease' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{
            margin: 0, fontSize: 24, fontWeight: 700, fontFamily: 'var(--font-display)',
            background: 'linear-gradient(135deg, #06b6d4, #7c3aed)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>Research Command Center</h1>
          <p style={{ margin: '4px 0 0', color: '#475569', fontSize: 13 }}>
            Study sessions · Concept notes · DFT pipeline · Content creation
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <div style={{
            padding: '10px 16px', background: 'rgba(6,182,212,0.08)',
            border: '1px solid rgba(6,182,212,0.2)', borderRadius: 10, textAlign: 'center',
          }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: '#06b6d4', fontFamily: 'var(--font-display)' }}>
              {Math.floor(todayMinutes / 60)}h {todayMinutes % 60}m
            </div>
            <div style={{ fontSize: 10, color: '#64748b' }}>Today's Study</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ marginBottom: 24 }}>
        <Tabs
          tabs={[
            { id: 'sessions', label: 'Study Sessions', icon: '⏱️' },
            { id: 'notes', label: 'Concept Notes', icon: '📝' },
            { id: 'pipeline', label: 'Research Pipeline', icon: '⚗️' },
            { id: 'content', label: 'Content Pipeline', icon: '🎬' },
          ]}
          active={activeTab}
          onChange={setActiveTab}
        />
      </div>

      {/* STUDY SESSIONS */}
      {activeTab === 'sessions' && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
            <StatCard label="Today" value={`${Math.floor(todayMinutes / 60)}h ${todayMinutes % 60}m`} color="#7c3aed" icon="⏱️" />
            <StatCard label="Sessions Today" value={todaySessions.length} color="#06b6d4" icon="🎯" />
            <StatCard label="Total Sessions" value={studySessions.length} color="#10b981" icon="📊" />
            <StatCard label="Avg Quality" value={studySessions.length > 0 ? (studySessions.reduce((a, s) => a + s.quality, 0) / studySessions.length).toFixed(1) : '—'} color="#f59e0b" icon="⭐" />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 14 }}>
            <Button onClick={() => setSessionModal(true)}>+ Log Session</Button>
          </div>

          {/* Subject breakdown */}
          <Card style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>
              📊 Study Hours by Subject (All Time)
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {Object.entries(subjectTotals)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 8)
                .map(([subject, mins]) => {
                  const maxMins = Math.max(...Object.values(subjectTotals));
                  return (
                    <div key={subject}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 12 }}>
                        <span style={{ color: '#cbd5e1' }}>{subject}</span>
                        <span style={{ color: '#64748b' }}>{Math.floor(mins / 60)}h {mins % 60}m</span>
                      </div>
                      <ProgressBar value={(mins / maxMins) * 100} color="#7c3aed" height={5} glow />
                    </div>
                  );
                })}
              {Object.keys(subjectTotals).length === 0 && (
                <div style={{ fontSize: 13, color: '#374151', fontStyle: 'italic', padding: '20px 0' }}>
                  No sessions logged yet. Start tracking your study time.
                </div>
              )}
            </div>
          </Card>

          {/* Sessions list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {studySessions.slice(0, 20).map(s => (
              <Card key={s.id} style={{ padding: '14px 16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{
                    width: 42, height: 42, borderRadius: 10,
                    background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.3)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 11, fontWeight: 700, color: '#a78bfa', flexShrink: 0,
                    fontFamily: 'var(--font-display)',
                  }}>
                    {s.durationMinutes}m
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#e2e8f0' }}>{s.topic || s.subject}</div>
                    <div style={{ fontSize: 11, color: '#475569' }}>
                      {s.subject} · {s.type.replace('_', ' ')} · {s.date}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <span style={{ fontSize: 12, color: '#f59e0b' }}>{'★'.repeat(s.quality)}</span>
                    {s.distractions > 0 && (
                      <span style={{ fontSize: 11, color: '#f43f5e' }}>{s.distractions}x distracted</span>
                    )}
                  </div>
                </div>
                {s.notes && (
                  <div style={{ marginTop: 8, fontSize: 12, color: '#64748b', borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: 8 }}>
                    {s.notes}
                  </div>
                )}
              </Card>
            ))}
          </div>

          {/* Session Modal */}
          <Modal isOpen={sessionModal} onClose={() => setSessionModal(false)} title="Log Study Session">
            <form onSubmit={handleAddSession}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Subject</label>
                  <select value={sessionForm.subject} onChange={e => setSessionForm(f => ({ ...f, subject: e.target.value as PhysicsSubject }))}>
                    {PHYSICS_SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Topic / Label *</label>
                  <input placeholder="e.g., Perturbation Theory Ch. 3" value={sessionForm.topic} onChange={e => setSessionForm(f => ({ ...f, topic: e.target.value }))} required autoFocus />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Duration (min)</label>
                    <input type="number" min={5} max={600} value={sessionForm.durationMinutes} onChange={e => setSessionForm(f => ({ ...f, durationMinutes: Number(e.target.value) }))} />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Type</label>
                    <select value={sessionForm.type} onChange={e => setSessionForm(f => ({ ...f, type: e.target.value as SessionType }))}>
                      <option value="deep_work">Deep Work</option>
                      <option value="pomodoro">Pomodoro</option>
                      <option value="flow">Flow State</option>
                      <option value="review">Review</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Quality (1-5)</label>
                    <input type="number" min={1} max={5} value={sessionForm.quality} onChange={e => setSessionForm(f => ({ ...f, quality: Number(e.target.value) as 1|2|3|4|5 }))} />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Distractions</label>
                    <input type="number" min={0} value={sessionForm.distractions} onChange={e => setSessionForm(f => ({ ...f, distractions: Number(e.target.value) }))} />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Date</label>
                    <input type="date" value={sessionForm.date} onChange={e => setSessionForm(f => ({ ...f, date: e.target.value }))} />
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Notes</label>
                  <textarea placeholder="What did you work on? Any key insights?" value={sessionForm.notes} onChange={e => setSessionForm(f => ({ ...f, notes: e.target.value }))} rows={3} />
                </div>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                  <Button variant="ghost" type="button" onClick={() => setSessionModal(false)}>Cancel</Button>
                  <Button type="submit">Log Session</Button>
                </div>
              </div>
            </form>
          </Modal>
        </div>
      )}

      {/* CONCEPT NOTES */}
      {activeTab === 'notes' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 14 }}>
            <Button onClick={() => setNoteModal(true)}>+ New Concept Note</Button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {conceptNotes.map(note => (
              <Card key={note.id}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 600, color: '#f1f5f9', marginBottom: 4 }}>{note.topic}</div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <Badge color="violet">{note.subject}</Badge>
                      <span style={{ fontSize: 11, color: '#475569' }}>{note.date}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button onClick={() => deleteConceptNote(note.id)} style={{
                      background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.15)',
                      borderRadius: 7, color: '#f43f5e', cursor: 'pointer', padding: '4px 8px', fontSize: 11,
                      fontFamily: 'var(--font-body)',
                    }}>🗑</button>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  {note.understood && (
                    <div style={{ padding: '10px 12px', background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.15)', borderRadius: 9, borderLeft: '2px solid #10b981' }}>
                      <div style={{ fontSize: 10, color: '#10b981', fontWeight: 700, marginBottom: 4 }}>✅ UNDERSTOOD</div>
                      <div style={{ fontSize: 12, color: '#cbd5e1', lineHeight: 1.5 }}>{note.understood}</div>
                    </div>
                  )}
                  {note.confused && (
                    <div style={{ padding: '10px 12px', background: 'rgba(244,63,94,0.06)', border: '1px solid rgba(244,63,94,0.15)', borderRadius: 9, borderLeft: '2px solid #f43f5e' }}>
                      <div style={{ fontSize: 10, color: '#f43f5e', fontWeight: 700, marginBottom: 4 }}>❓ CONFUSED</div>
                      <div style={{ fontSize: 12, color: '#cbd5e1', lineHeight: 1.5 }}>{note.confused}</div>
                    </div>
                  )}
                  {note.derivationSteps && (
                    <div style={{ padding: '10px 12px', background: 'rgba(6,182,212,0.05)', border: '1px solid rgba(6,182,212,0.1)', borderRadius: 9, borderLeft: '2px solid #06b6d4' }}>
                      <div style={{ fontSize: 10, color: '#06b6d4', fontWeight: 700, marginBottom: 4 }}>📐 DERIVATION</div>
                      <div style={{ fontSize: 12, color: '#94a3b8', fontFamily: 'monospace', lineHeight: 1.6 }}>{note.derivationSteps}</div>
                    </div>
                  )}
                  {note.contentIdea && (
                    <div style={{ padding: '10px 12px', background: 'rgba(245,158,11,0.07)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 9, borderLeft: '2px solid #f59e0b' }}>
                      <div style={{ fontSize: 10, color: '#f59e0b', fontWeight: 700, marginBottom: 4 }}>💡 CONTENT IDEA</div>
                      <div style={{ fontSize: 12, color: '#cbd5e1', lineHeight: 1.5 }}>{note.contentIdea}</div>
                    </div>
                  )}
                </div>

                {note.derivationNext && (
                  <div style={{ marginTop: 10, padding: '8px 12px', background: 'rgba(129,140,248,0.06)', borderRadius: 8, borderLeft: '2px solid #818cf8', fontSize: 12, color: '#94a3b8' }}>
                    <span style={{ color: '#818cf8', fontWeight: 600 }}>→ Next: </span>{note.derivationNext}
                  </div>
                )}

                {note.tags.length > 0 && (
                  <div style={{ marginTop: 10, display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    {note.tags.map(t => (
                      <span key={t} style={{ fontSize: 10, padding: '2px 7px', borderRadius: '99px', background: 'rgba(124,58,237,0.1)', color: '#a78bfa', border: '1px solid rgba(124,58,237,0.2)' }}>
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
              </Card>
            ))}

            {conceptNotes.length === 0 && (
              <div style={{ textAlign: 'center', padding: '48px', color: '#374151' }}>
                <div style={{ fontSize: 32, marginBottom: 12 }}>📝</div>
                No concept notes yet. Capture your first physics insight.
              </div>
            )}
          </div>

          {/* Concept Note Modal */}
          <Modal isOpen={noteModal} onClose={() => setNoteModal(false)} title="New Concept Note" width={640}>
            <form onSubmit={handleAddNote}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Subject</label>
                    <select value={noteForm.subject} onChange={e => setNoteForm(f => ({ ...f, subject: e.target.value as PhysicsSubject }))}>
                      {PHYSICS_SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Date</label>
                    <input type="date" value={noteForm.date} onChange={e => setNoteForm(f => ({ ...f, date: e.target.value }))} />
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Topic *</label>
                  <input placeholder="e.g., WKB Approximation" value={noteForm.topic} onChange={e => setNoteForm(f => ({ ...f, topic: e.target.value }))} required autoFocus />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#10b981', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>✅ What I Understood</label>
                  <textarea placeholder="Clear concepts, derivations that made sense..." value={noteForm.understood} onChange={e => setNoteForm(f => ({ ...f, understood: e.target.value }))} rows={3} required style={{ borderLeft: '2px solid rgba(16,185,129,0.4)' }} />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#f43f5e', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>❓ What Confused Me</label>
                  <textarea placeholder="Gaps, unclear steps, need to revisit..." value={noteForm.confused} onChange={e => setNoteForm(f => ({ ...f, confused: e.target.value }))} rows={3} style={{ borderLeft: '2px solid rgba(244,63,94,0.4)' }} />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#06b6d4', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>📐 Key Derivation Steps</label>
                  <textarea placeholder="Main steps, key equations, boundary conditions..." value={noteForm.derivationSteps} onChange={e => setNoteForm(f => ({ ...f, derivationSteps: e.target.value }))} rows={3} style={{ borderLeft: '2px solid rgba(6,182,212,0.4)', fontFamily: 'monospace' }} />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#f59e0b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>💡 Content Idea</label>
                  <textarea placeholder="Could this become a video? What visual would explain it?" value={noteForm.contentIdea} onChange={e => setNoteForm(f => ({ ...f, contentIdea: e.target.value }))} rows={2} style={{ borderLeft: '2px solid rgba(245,158,11,0.4)' }} />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#818cf8', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>🔜 Derive Next</label>
                  <input placeholder="What's the next derivation to work on?" value={noteForm.derivationNext} onChange={e => setNoteForm(f => ({ ...f, derivationNext: e.target.value }))} />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Tags</label>
                  <input placeholder="e.g., quantum, perturbation, harmonic-oscillator" value={noteForm.tags} onChange={e => setNoteForm(f => ({ ...f, tags: e.target.value }))} />
                </div>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                  <Button variant="ghost" type="button" onClick={() => setNoteModal(false)}>Cancel</Button>
                  <Button type="submit">Save Concept Note</Button>
                </div>
              </div>
            </form>
          </Modal>
        </div>
      )}

      {/* RESEARCH PIPELINE */}
      {activeTab === 'pipeline' && (
        <div>
          <div style={{
            padding: '14px 18px', marginBottom: 20,
            background: 'rgba(6,182,212,0.06)', border: '1px solid rgba(6,182,212,0.15)', borderRadius: 12,
            display: 'flex', alignItems: 'center', gap: 12,
          }}>
            <span style={{ fontSize: 24 }}>⚗️</span>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#e2e8f0' }}>Double Perovskite DFT Research Pipeline</div>
              <div style={{ fontSize: 12, color: '#64748b' }}>
                Track CASTEP workflows, convergence testing, k-points, cutoff energies, and paper progression
              </div>
            </div>
            <Button style={{ marginLeft: 'auto' }} onClick={() => { setEditResearch(null); setResearchModal(true); }}>
              + New Project
            </Button>
          </div>

          {researchProjects.map(p => <ResearchPipeline key={p.id} project={p} />)}

          {researchProjects.length === 0 && (
            <div style={{ textAlign: 'center', padding: '48px', color: '#374151' }}>
              No research projects yet. Add your first DFT project.
            </div>
          )}

          <Modal isOpen={researchModal} onClose={() => { setResearchModal(false); setEditResearch(null); }} title={editResearch ? 'Edit Research Project' : 'New Research Project'} width={640}>
            <form onSubmit={handleAddResearch}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Project Title *</label>
                  <input placeholder="e.g., Ba₂MgWO₆ Electronic Structure Study" value={researchForm.title} onChange={e => setResearchForm(f => ({ ...f, title: e.target.value }))} required autoFocus />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Material Name</label>
                    <input placeholder="e.g., Ba₂MgWO₆" value={researchForm.material} onChange={e => setResearchForm(f => ({ ...f, material: e.target.value }))} />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Current Stage</label>
                    <select value={researchForm.currentStage} onChange={e => setResearchForm(f => ({ ...f, currentStage: e.target.value as ResearchStage }))}>
                      {RESEARCH_STAGES.map(s => <option key={s} value={s}>{STAGE_LABELS[s]}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Description</label>
                  <textarea placeholder="What is this study about? What's the scientific question?" value={researchForm.description} onChange={e => setResearchForm(f => ({ ...f, description: e.target.value }))} rows={3} />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#06b6d4', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Simulation Notes</label>
                  <textarea placeholder="k-points, cutoff energy, functional, convergence status..." value={researchForm.simulationNotes} onChange={e => setResearchForm(f => ({ ...f, simulationNotes: e.target.value }))} rows={3} style={{ fontFamily: 'monospace', fontSize: 12 }} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: '#f43f5e', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>⚠️ Blocker</label>
                    <input placeholder="What's blocking you?" value={researchForm.blocker} onChange={e => setResearchForm(f => ({ ...f, blocker: e.target.value }))} />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: '#10b981', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Next Action</label>
                    <input placeholder="What's the immediate next step?" value={researchForm.nextAction} onChange={e => setResearchForm(f => ({ ...f, nextAction: e.target.value }))} />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Target Journal</label>
                    <input placeholder="e.g., PRB, JPCM" value={researchForm.targetJournal} onChange={e => setResearchForm(f => ({ ...f, targetJournal: e.target.value }))} />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Status</label>
                    <select value={researchForm.status} onChange={e => setResearchForm(f => ({ ...f, status: e.target.value as Status }))}>
                      <option value="active">Active</option>
                      <option value="paused">Paused</option>
                      <option value="blocked">Blocked</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Priority</label>
                    <select value={researchForm.priority} onChange={e => setResearchForm(f => ({ ...f, priority: e.target.value as Priority }))}>
                      <option value="critical">Critical</option>
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Tags</label>
                  <input placeholder="DFT, CASTEP, perovskite, band-structure..." value={researchForm.tags} onChange={e => setResearchForm(f => ({ ...f, tags: e.target.value }))} />
                </div>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                  <Button variant="ghost" type="button" onClick={() => { setResearchModal(false); setEditResearch(null); }}>Cancel</Button>
                  <Button type="submit">{editResearch ? 'Update Project' : 'Create Project'}</Button>
                </div>
              </div>
            </form>
          </Modal>
        </div>
      )}

      {/* CONTENT PIPELINE */}
      {activeTab === 'content' && (
        <div>
          <div style={{
            padding: '14px 18px', marginBottom: 20,
            background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.15)', borderRadius: 12,
            display: 'flex', alignItems: 'center', gap: 12,
          }}>
            <span style={{ fontSize: 24 }}>🎬</span>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#e2e8f0' }}>Educational Content Pipeline</div>
              <div style={{ fontSize: 12, color: '#64748b' }}>
                Track your Manim animations, YouTube scripts, and physics explainer production
              </div>
            </div>
            <Button variant="gold" style={{ marginLeft: 'auto' }} onClick={() => { setEditContent(null); setContentModal(true); }}>
              + New Content Project
            </Button>
          </div>

          {contentProjects.map(p => <ContentCard key={p.id} project={p} />)}

          {contentProjects.length === 0 && (
            <div style={{ textAlign: 'center', padding: '48px', color: '#374151' }}>
              No content projects yet. Start your first physics explainer.
            </div>
          )}

          <Modal isOpen={contentModal} onClose={() => { setContentModal(false); setEditContent(null); }} title={editContent ? 'Edit Content Project' : 'New Content Project'} width={580}>
            <form onSubmit={handleAddContent}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Title *</label>
                  <input placeholder='e.g., "What is a Bloch Function?"' value={contentForm.title} onChange={e => setContentForm(f => ({ ...f, title: e.target.value }))} required autoFocus />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Concept</label>
                  <textarea placeholder="What physics concept does this cover?" value={contentForm.concept} onChange={e => setContentForm(f => ({ ...f, concept: e.target.value }))} rows={2} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Platform</label>
                    <select value={contentForm.platform} onChange={e => setContentForm(f => ({ ...f, platform: e.target.value as Platform }))}>
                      <option value="youtube">YouTube</option>
                      <option value="instagram">Instagram</option>
                      <option value="facebook">Facebook</option>
                      <option value="all">All Platforms</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Current Stage</label>
                    <select value={contentForm.currentStage} onChange={e => setContentForm(f => ({ ...f, currentStage: e.target.value as ContentStage }))}>
                      {CONTENT_STAGES.map(s => <option key={s} value={s}>{CONTENT_STAGE_LABELS[s]}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#06b6d4', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Script Notes</label>
                  <textarea placeholder="Key points, structure, analogies to use..." value={contentForm.scriptNotes} onChange={e => setContentForm(f => ({ ...f, scriptNotes: e.target.value }))} rows={3} />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#f59e0b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Animation Notes</label>
                  <textarea placeholder="Manim scenes, visual ideas, transitions..." value={contentForm.animationNotes} onChange={e => setContentForm(f => ({ ...f, animationNotes: e.target.value }))} rows={3} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Target Date</label>
                    <input type="date" value={contentForm.targetDate} onChange={e => setContentForm(f => ({ ...f, targetDate: e.target.value }))} />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Status</label>
                    <select value={contentForm.status} onChange={e => setContentForm(f => ({ ...f, status: e.target.value as Status }))}>
                      <option value="active">Active</option>
                      <option value="paused">Paused</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Priority</label>
                    <select value={contentForm.priority} onChange={e => setContentForm(f => ({ ...f, priority: e.target.value as Priority }))}>
                      <option value="critical">Critical</option>
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Tags</label>
                  <input placeholder="quantum, solid-state, manim, animation..." value={contentForm.tags} onChange={e => setContentForm(f => ({ ...f, tags: e.target.value }))} />
                </div>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                  <Button variant="ghost" type="button" onClick={() => { setContentModal(false); setEditContent(null); }}>Cancel</Button>
                  <Button type="submit">{editContent ? 'Update Project' : 'Create Project'}</Button>
                </div>
              </div>
            </form>
          </Modal>
        </div>
      )}
    </div>
  );
};
