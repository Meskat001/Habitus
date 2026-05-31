import React, { useState, useEffect, useRef } from 'react';
import { format } from 'date-fns';
import { useStore } from '../store/useStore';
import { Button, Card, StatCard } from '../components/ui';
import { PHYSICS_SUBJECTS } from '../types';
import type { PhysicsSubject, SessionType } from '../types';

type TimerMode = 'pomodoro' | 'deep_work' | 'custom';
type TimerState = 'idle' | 'running' | 'paused' | 'done';

const PRESETS: Record<TimerMode, { duration: number; label: string; description: string }> = {
  pomodoro: { duration: 25 * 60, label: '25 min Pomodoro', description: 'Classic focus sprint. 5 min break after.' },
  deep_work: { duration: 90 * 60, label: '90 min Deep Work', description: 'Full deep work block for complex problems.' },
  custom: { duration: 45 * 60, label: 'Custom Session', description: 'Set your own duration and focus type.' },
};

export const FocusModePage: React.FC = () => {
  const { addFocusSession, focusSessions } = useStore();
  const today = format(new Date(), 'yyyy-MM-dd');

  const [mode, setMode] = useState<TimerMode>('deep_work');
  const [timerState, setTimerState] = useState<TimerState>('idle');
  const [remaining, setRemaining] = useState(PRESETS.deep_work.duration);
  const [totalTime, setTotalTime] = useState(PRESETS.deep_work.duration);
  const [customMinutes, setCustomMinutes] = useState(45);
  const [label, setLabel] = useState('Deep Physics Study');
  const [subject, setSubject] = useState<PhysicsSubject>('Quantum Mechanics');
  const [quality, setQuality] = useState<1|2|3|4|5>(4);
  const [distractions, setDistractions] = useState<string[]>([]);
  const [sessionType, setSessionType] = useState<SessionType>('deep_work');
  const [showDoneModal, setShowDoneModal] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const todayFocusSessions = focusSessions.filter(s => s.date === today && s.completed);
  const todayFocusMinutes = todayFocusSessions.reduce((a, s) => a + s.durationMinutes, 0);
  const totalFocusMinutes = focusSessions.filter(s => s.completed).reduce((a, s) => a + s.durationMinutes, 0);
  const avgQuality = focusSessions.length > 0
    ? (focusSessions.reduce((a, s) => a + (s.quality || 0), 0) / focusSessions.length).toFixed(1)
    : '—';

  useEffect(() => {
    if (timerState === 'running') {
      intervalRef.current = setInterval(() => {
        setRemaining(r => {
          if (r <= 1) {
            clearInterval(intervalRef.current!);
            setTimerState('done');
            setShowDoneModal(true);
            return 0;
          }
          return r - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [timerState]);

  const handleModeChange = (m: TimerMode) => {
    setMode(m);
    const duration = m === 'custom' ? customMinutes * 60 : PRESETS[m].duration;
    setRemaining(duration);
    setTotalTime(duration);
    setTimerState('idle');
    setSessionType(m === 'pomodoro' ? 'pomodoro' : 'deep_work');
  };

  const handleStart = () => {
    if (timerState === 'idle' || timerState === 'done') {
      const duration = mode === 'custom' ? customMinutes * 60 : PRESETS[mode].duration;
      setRemaining(duration);
      setTotalTime(duration);
    }
    setTimerState('running');
  };

  const handlePause = () => setTimerState('paused');

  const handleReset = () => {
    setTimerState('idle');
    const duration = mode === 'custom' ? customMinutes * 60 : PRESETS[mode].duration;
    setRemaining(duration);
    setTotalTime(duration);
  };

  const handleAddDistraction = () => {
    setDistractions(d => [...d, `Distraction ${d.length + 1}`]);
  };

  const handleSaveSession = () => {
    const durationMinutes = Math.round((totalTime - remaining) / 60) || Math.round(totalTime / 60);
    addFocusSession({
      date: today,
      subject,
      label,
      durationMinutes,
      type: sessionType,
      quality,
      distractions,
      completed: true,
    });
    setShowDoneModal(false);
    setTimerState('idle');
    setDistractions([]);
    const duration = mode === 'custom' ? customMinutes * 60 : PRESETS[mode].duration;
    setRemaining(duration);
    setTotalTime(duration);
  };

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  const progress = totalTime > 0 ? 1 - remaining / totalTime : 0;
  const circumference = 2 * Math.PI * 100;

  const timeColor = timerState === 'running'
    ? '#a78bfa'
    : timerState === 'done'
      ? '#10b981'
      : '#06b6d4';

  return (
    <div style={{
      minHeight: '100vh',
      background: 'radial-gradient(ellipse at 50% 30%, rgba(124,58,237,0.12) 0%, transparent 60%), radial-gradient(ellipse at 80% 80%, rgba(6,182,212,0.08) 0%, transparent 50%), #080b14',
      padding: '28px 32px',
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      animation: 'fadeIn 0.4s ease',
    }}>
      {/* Header */}
      <div style={{ width: '100%', maxWidth: 900, marginBottom: 32 }}>
        <h1 style={{
          margin: 0, fontSize: 24, fontWeight: 700, fontFamily: 'var(--font-display)',
          background: 'linear-gradient(135deg, #a78bfa, #22d3ee)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          textAlign: 'center',
        }}>Focus Mode</h1>
        <p style={{ textAlign: 'center', color: '#475569', fontSize: 13, marginTop: 6 }}>
          Enter the flow state. No distractions.
        </p>
      </div>

      <div style={{ width: '100%', maxWidth: 900 }}>
        {/* Stats row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 28 }}>
          <StatCard label="Today Focus" value={`${Math.floor(todayFocusMinutes / 60)}h ${todayFocusMinutes % 60}m`} color="#7c3aed" icon="⏱️" />
          <StatCard label="Sessions Today" value={todayFocusSessions.length} color="#06b6d4" icon="🎯" />
          <StatCard label="Avg Quality" value={avgQuality} color="#f59e0b" icon="⭐" />
          <StatCard label="Total Focus" value={`${Math.floor(totalFocusMinutes / 60)}h`} color="#10b981" icon="🔥" />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 24 }}>
          {/* Left: Settings */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Mode selection */}
            <Card>
              <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>
                Timer Mode
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {(Object.keys(PRESETS) as TimerMode[]).map(m => (
                  <button
                    key={m}
                    onClick={() => handleModeChange(m)}
                    style={{
                      padding: '10px 14px', borderRadius: 10, cursor: 'pointer', textAlign: 'left',
                      fontFamily: 'var(--font-body)', transition: 'all 0.2s',
                      background: mode === m ? 'rgba(124,58,237,0.15)' : 'rgba(255,255,255,0.03)',
                      border: `1px solid ${mode === m ? 'rgba(124,58,237,0.35)' : 'rgba(255,255,255,0.06)'}`,
                    }}
                  >
                    <div style={{ fontSize: 13, fontWeight: 600, color: mode === m ? '#a78bfa' : '#e2e8f0' }}>
                      {PRESETS[m].label}
                    </div>
                    <div style={{ fontSize: 11, color: '#475569', marginTop: 2 }}>{PRESETS[m].description}</div>
                  </button>
                ))}
              </div>
              {mode === 'custom' && (
                <div style={{ marginTop: 12 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Duration (minutes): {customMinutes}
                  </label>
                  <input
                    type="range" min={5} max={240} step={5}
                    value={customMinutes}
                    onChange={e => {
                      setCustomMinutes(Number(e.target.value));
                      const dur = Number(e.target.value) * 60;
                      setRemaining(dur); setTotalTime(dur);
                    }}
                    style={{ width: '100%', accentColor: '#7c3aed' }}
                  />
                </div>
              )}
            </Card>

            {/* Session config */}
            <Card>
              <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>
                Session Details
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Label</label>
                  <input value={label} onChange={e => setLabel(e.target.value)} placeholder="What are you working on?" />
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Subject</label>
                  <select value={subject} onChange={e => setSubject(e.target.value as PhysicsSubject)}>
                    {PHYSICS_SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Session Type</label>
                  <select value={sessionType} onChange={e => setSessionType(e.target.value as SessionType)}>
                    <option value="deep_work">Deep Work</option>
                    <option value="pomodoro">Pomodoro</option>
                    <option value="flow">Flow State</option>
                    <option value="review">Review</option>
                  </select>
                </div>
              </div>
            </Card>

            {/* Distraction log */}
            {timerState === 'running' && (
              <Card style={{ background: 'rgba(244,63,94,0.05)', borderColor: 'rgba(244,63,94,0.15)' }}>
                <div style={{ fontSize: 11, color: '#f43f5e', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>
                  ⚠️ Distraction Log
                </div>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={handleAddDistraction}
                  style={{ marginBottom: 8, width: '100%', justifyContent: 'center' }}
                >
                  + Log Distraction
                </Button>
                {distractions.length > 0 && (
                  <div style={{ fontSize: 11, color: '#64748b' }}>
                    {distractions.length} distraction{distractions.length !== 1 ? 's' : ''} logged
                  </div>
                )}
              </Card>
            )}
          </div>

          {/* Right: Timer */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Card style={{ width: '100%', textAlign: 'center', padding: '32px 24px' }}>
              {/* Circular timer */}
              <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
                <svg width={240} height={240} style={{ transform: 'rotate(-90deg)' }}>
                  {/* Background glow */}
                  <circle cx={120} cy={120} r={100} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={10} />
                  {/* Progress */}
                  <circle
                    cx={120} cy={120} r={100}
                    fill="none"
                    stroke={timeColor}
                    strokeWidth={10}
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference * (1 - progress)}
                    style={{ transition: 'stroke-dashoffset 1s linear', filter: `drop-shadow(0 0 8px ${timeColor}60)` }}
                  />
                  {/* Inner ring */}
                  <circle cx={120} cy={120} r={88} fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth={1} />
                </svg>
                <div style={{
                  position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center',
                }}>
                  <div style={{
                    fontSize: 52, fontWeight: 700, fontFamily: 'var(--font-display)',
                    color: timeColor, lineHeight: 1,
                    textShadow: `0 0 30px ${timeColor}80`,
                  }}>
                    {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
                  </div>
                  <div style={{ fontSize: 12, color: '#475569', marginTop: 8, fontWeight: 500 }}>
                    {timerState === 'idle' ? PRESETS[mode].label : timerState === 'running' ? '⚡ In Flow' : timerState === 'paused' ? '⏸ Paused' : '✅ Complete!'}
                  </div>
                </div>
              </div>

              {/* Subject label */}
              <div style={{
                fontSize: 14, fontWeight: 600, color: '#94a3b8', marginBottom: 6,
                fontFamily: 'var(--font-display)',
              }}>{label}</div>
              <div style={{ fontSize: 12, color: '#475569', marginBottom: 24 }}>{subject}</div>

              {/* Controls */}
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
                {timerState === 'idle' || timerState === 'done' ? (
                  <Button
                    onClick={handleStart}
                    size="lg"
                    style={{
                      background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
                      boxShadow: '0 4px 20px rgba(124,58,237,0.4)',
                      padding: '12px 32px', fontSize: 16,
                    }}
                  >
                    {timerState === 'done' ? '🔄 New Session' : '▶ Start Focus'}
                  </Button>
                ) : timerState === 'running' ? (
                  <>
                    <Button onClick={handlePause} variant="secondary" size="lg">⏸ Pause</Button>
                    <Button onClick={handleReset} variant="ghost" size="lg">⏹ Stop</Button>
                  </>
                ) : (
                  <>
                    <Button onClick={handleStart} size="lg">▶ Resume</Button>
                    <Button onClick={handleReset} variant="ghost" size="lg">⏹ Stop</Button>
                  </>
                )}
              </div>

              {/* Breathing animation during focus */}
              {timerState === 'running' && (
                <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                  <div style={{
                    width: 8, height: 8, borderRadius: '50%',
                    background: timeColor,
                    animation: 'breathe 4s ease-in-out infinite',
                    boxShadow: `0 0 16px ${timeColor}`,
                  }} />
                  <div style={{ fontSize: 11, color: '#374151' }}>Stay in the zone</div>
                </div>
              )}
            </Card>

            {/* Recent focus sessions */}
            <Card style={{ width: '100%', marginTop: 14, padding: '16px 20px' }}>
              <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>
                Recent Sessions
              </div>
              {focusSessions.slice(0, 5).map(s => (
                <div key={s.id} style={{
                  display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0',
                  borderBottom: '1px solid rgba(255,255,255,0.04)',
                }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 9, background: 'rgba(124,58,237,0.12)',
                    border: '1px solid rgba(124,58,237,0.2)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 11, fontWeight: 700, color: '#a78bfa', flexShrink: 0,
                  }}>{s.durationMinutes}m</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12, fontWeight: 500, color: '#e2e8f0' }}>{s.label}</div>
                    <div style={{ fontSize: 10, color: '#475569' }}>{s.subject} · {s.date}</div>
                  </div>
                  <div style={{ fontSize: 12, color: '#f59e0b' }}>{'★'.repeat(s.quality)}</div>
                </div>
              ))}
              {focusSessions.length === 0 && (
                <div style={{ fontSize: 13, color: '#374151', fontStyle: 'italic' }}>No sessions yet. Start your first one!</div>
              )}
            </Card>
          </div>
        </div>
      </div>

      {/* Post-session modal */}
      {showDoneModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 300,
          animation: 'fadeIn 0.3s ease',
        }}>
          <div style={{
            background: 'linear-gradient(135deg, #0f172a, #1a1040)',
            border: '1px solid rgba(16,185,129,0.3)',
            borderRadius: 24, padding: 40, maxWidth: 440, width: '100%',
            textAlign: 'center',
            boxShadow: '0 0 60px rgba(16,185,129,0.15)',
          }}>
            <div style={{ fontSize: 48, marginBottom: 16, animation: 'float 3s ease-in-out infinite' }}>🎉</div>
            <h2 style={{
              fontSize: 24, fontWeight: 700, margin: '0 0 8px',
              fontFamily: 'var(--font-display)',
              background: 'linear-gradient(135deg, #10b981, #34d399)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}>Session Complete!</h2>
            <p style={{ color: '#64748b', fontSize: 13, margin: '0 0 24px' }}>
              Amazing work. You stayed focused. Rate this session.
            </p>
            <div style={{ marginBottom: 24 }}>
              <div style={{ fontSize: 12, color: '#64748b', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>Session Quality</div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
                {[1,2,3,4,5].map(q => (
                  <button
                    key={q}
                    onClick={() => setQuality(q as 1|2|3|4|5)}
                    style={{
                      width: 44, height: 44, borderRadius: 12, cursor: 'pointer', fontSize: 18,
                      fontFamily: 'var(--font-body)',
                      background: quality === q ? 'rgba(245,158,11,0.25)' : 'rgba(255,255,255,0.05)',
                      border: `1px solid ${quality === q ? 'rgba(245,158,11,0.5)' : 'rgba(255,255,255,0.08)'}`,
                      transform: quality === q ? 'scale(1.15)' : 'scale(1)',
                      transition: 'all 0.2s',
                    }}
                  >{'★'}</button>
                ))}
              </div>
            </div>
            <Button onClick={handleSaveSession} size="lg" style={{ width: '100%', justifyContent: 'center' }}>
              ✓ Save & Close
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
