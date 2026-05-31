import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { Button } from './ui';

const steps = ['welcome', 'identity', 'goals', 'habits', 'targets', 'ready'];

export const Onboarding: React.FC = () => {
  const { completeOnboarding } = useStore();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    name: '',
    academicFocus: 'Computational Materials Science & Physics',
    currentGoalSummary: '',
    focusArea: 'balanced' as 'study' | 'research' | 'content' | 'balanced',
    dailyStudyTargetMinutes: 180,
    dailyDeepWorkTargetMinutes: 240,
    waterTargetGlasses: 8,
  });

  const update = (k: string, v: unknown) => setForm(f => ({ ...f, [k]: v }));

  const handleComplete = () => {
    completeOnboarding({
      ...form,
      onboardingComplete: true,
    });
  };

  const progress = ((step + 1) / steps.length) * 100;

  return (
    <div style={{
      minHeight: '100vh',
      background: 'radial-gradient(ellipse at 30% 20%, rgba(124,58,237,0.15) 0%, transparent 50%), radial-gradient(ellipse at 70% 80%, rgba(6,182,212,0.1) 0%, transparent 50%), #080b14',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 20,
    }}>
      {/* Ambient orbs */}
      <div style={{
        position: 'fixed', width: 500, height: 500, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(124,58,237,0.08) 0%, transparent 70%)',
        top: -100, left: -100, pointerEvents: 'none',
      }} />
      <div style={{
        position: 'fixed', width: 400, height: 400, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(6,182,212,0.06) 0%, transparent 70%)',
        bottom: -100, right: -100, pointerEvents: 'none',
      }} />

      <div style={{
        width: '100%', maxWidth: 600,
        background: 'rgba(10,13,22,0.95)',
        border: '1px solid rgba(124,58,237,0.2)',
        borderRadius: 24,
        overflow: 'hidden',
        boxShadow: '0 24px 80px rgba(0,0,0,0.8), 0 0 60px rgba(124,58,237,0.1)',
        animation: 'fadeIn 0.5s ease',
      }}>
        {/* Progress bar */}
        <div style={{ height: 3, background: 'rgba(255,255,255,0.04)' }}>
          <div style={{
            height: '100%', width: `${progress}%`,
            background: 'linear-gradient(90deg, #7c3aed, #06b6d4)',
            transition: 'width 0.5s cubic-bezier(0.4,0,0.2,1)',
            boxShadow: '0 0 12px rgba(124,58,237,0.6)',
          }} />
        </div>

        <div style={{ padding: '40px 48px' }}>
          {step === 0 && (
            <div style={{ animation: 'fadeIn 0.4s ease' }}>
              <div style={{
                width: 64, height: 64, borderRadius: 18,
                background: 'linear-gradient(135deg, #7c3aed, #06b6d4)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 28, marginBottom: 28,
                boxShadow: '0 0 32px rgba(124,58,237,0.4)',
              }}>⚛</div>
              <h1 style={{
                fontSize: 32, fontWeight: 700, margin: '0 0 12px',
                fontFamily: 'var(--font-display)',
                background: 'linear-gradient(135deg, #a78bfa, #22d3ee)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              }}>Welcome to Habitus OS</h1>
              <p style={{ color: '#64748b', fontSize: 16, lineHeight: 1.6, margin: '0 0 32px' }}>
                Your personal <strong style={{ color: '#94a3b8' }}>Research & Study Command Center</strong>. 
                Built for physicists, researchers, and creators who want to build a great life through focus, 
                discipline, and deep work.
              </p>
              <div style={{
                padding: '20px', borderRadius: 14,
                background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.15)',
                marginBottom: 32,
              }}>
                <div style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.8 }}>
                  <div>⚛️ &nbsp;Advanced physics study tracking</div>
                  <div>🔬 &nbsp;DFT / CASTEP research pipeline</div>
                  <div>📖 &nbsp;Deep learning library management</div>
                  <div>🎬 &nbsp;Educational content creation workflow</div>
                  <div>📊 &nbsp;Premium analytics & reflection</div>
                </div>
              </div>
              <Button onClick={() => setStep(1)} size="lg" style={{ width: '100%', justifyContent: 'center' }}>
                Begin Setup →
              </Button>
            </div>
          )}

          {step === 1 && (
            <div style={{ animation: 'fadeIn 0.4s ease' }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>👤</div>
              <h2 style={{ fontSize: 22, fontWeight: 700, margin: '0 0 6px', fontFamily: 'var(--font-display)', color: '#f1f5f9' }}>
                Tell me about yourself
              </h2>
              <p style={{ color: '#64748b', fontSize: 13, margin: '0 0 28px' }}>This personalizes your entire experience.</p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Your Name</label>
                  <input placeholder="e.g., Ahmed" value={form.name} onChange={e => update('name', e.target.value)} />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Academic Focus</label>
                  <input placeholder="e.g., Physics PhD, Computational Materials Science" value={form.academicFocus} onChange={e => update('academicFocus', e.target.value)} />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Primary Focus Area</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    {(['study', 'research', 'content', 'balanced'] as const).map(area => (
                      <button
                        key={area}
                        onClick={() => update('focusArea', area)}
                        style={{
                          padding: '12px 16px',
                          borderRadius: 10,
                          cursor: 'pointer',
                          fontSize: 13, fontWeight: 500,
                          fontFamily: 'var(--font-body)',
                          transition: 'all 0.2s',
                          textAlign: 'left',
                          ...(form.focusArea === area ? {
                            background: 'rgba(124,58,237,0.2)',
                            border: '1px solid rgba(124,58,237,0.4)',
                            color: '#a78bfa',
                          } : {
                            background: 'rgba(255,255,255,0.04)',
                            border: '1px solid rgba(255,255,255,0.08)',
                            color: '#64748b',
                          }),
                        }}
                      >
                        {{ study: '📚 Deep Study', research: '🔬 Research', content: '🎬 Content', balanced: '⚡ All Three' }[area]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 28 }}>
                <Button variant="ghost" onClick={() => setStep(0)}>← Back</Button>
                <Button onClick={() => setStep(2)} style={{ flex: 1, justifyContent: 'center' }}>Continue →</Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div style={{ animation: 'fadeIn 0.4s ease' }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>🎯</div>
              <h2 style={{ fontSize: 22, fontWeight: 700, margin: '0 0 6px', fontFamily: 'var(--font-display)', color: '#f1f5f9' }}>
                What's your main goal right now?
              </h2>
              <p style={{ color: '#64748b', fontSize: 13, margin: '0 0 24px' }}>Be specific. This will guide your daily priorities.</p>
              <textarea
                placeholder="e.g., Complete my DFT study of double perovskites and submit a paper, while mastering QM for GRE prep..."
                value={form.currentGoalSummary}
                onChange={e => update('currentGoalSummary', e.target.value)}
                rows={5}
                style={{ marginBottom: 16 }}
              />
              <div style={{
                padding: '16px', borderRadius: 12,
                background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.15)',
                marginBottom: 24,
              }}>
                <div style={{ fontSize: 12, color: '#10b981', fontWeight: 600, marginBottom: 8 }}>💡 Pre-loaded for you:</div>
                <div style={{ fontSize: 12, color: '#64748b', lineHeight: 1.7 }}>
                  ✓ Double Perovskite DFT Research Project (Ba₂MgWO₆, Sr₂FeMoO₆)<br />
                  ✓ Physics study goals (QM, Solid State, Statistical Mechanics)<br />
                  ✓ GRE Physics preparation goal<br />
                  ✓ Educational content creation pipeline<br />
                  ✓ Core habits (study, research, journaling, exercise)
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <Button variant="ghost" onClick={() => setStep(1)}>← Back</Button>
                <Button onClick={() => setStep(3)} style={{ flex: 1, justifyContent: 'center' }}>Continue →</Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div style={{ animation: 'fadeIn 0.4s ease' }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>🔥</div>
              <h2 style={{ fontSize: 22, fontWeight: 700, margin: '0 0 6px', fontFamily: 'var(--font-display)', color: '#f1f5f9' }}>
                Your Core Habits
              </h2>
              <p style={{ color: '#64748b', fontSize: 13, margin: '0 0 20px' }}>These starter habits are pre-built for your profile. You can customize them later.</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 24 }}>
                {[
                  { icon: '⚛️', name: 'Morning Study Block', cat: 'Daily • Study' },
                  { icon: '🔬', name: 'Research Session', cat: 'Daily • Research' },
                  { icon: '📄', name: 'Read a Paper / Article', cat: 'Daily • Study' },
                  { icon: '📝', name: 'Concept Note', cat: 'Daily • Study' },
                  { icon: '📐', name: 'GRE Physics Practice', cat: 'Daily • Study' },
                  { icon: '🎬', name: 'Content Idea / Script', cat: 'Weekly • Content' },
                  { icon: '🪞', name: 'Journal / Reflection', cat: 'Daily • Personal' },
                  { icon: '🏃', name: 'Exercise', cat: 'Daily • Health' },
                ].map(h => (
                  <div key={h.name} style={{
                    display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px',
                    background: 'rgba(255,255,255,0.03)', borderRadius: 10,
                    border: '1px solid rgba(255,255,255,0.06)',
                  }}>
                    <span style={{ fontSize: 18 }}>{h.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 500, color: '#e2e8f0' }}>{h.name}</div>
                      <div style={{ fontSize: 11, color: '#475569' }}>{h.cat}</div>
                    </div>
                    <span style={{ fontSize: 14, color: '#10b981' }}>✓</span>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <Button variant="ghost" onClick={() => setStep(2)}>← Back</Button>
                <Button onClick={() => setStep(4)} style={{ flex: 1, justifyContent: 'center' }}>Continue →</Button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div style={{ animation: 'fadeIn 0.4s ease' }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>⏱️</div>
              <h2 style={{ fontSize: 22, fontWeight: 700, margin: '0 0 6px', fontFamily: 'var(--font-display)', color: '#f1f5f9' }}>
                Set Your Daily Targets
              </h2>
              <p style={{ color: '#64748b', fontSize: 13, margin: '0 0 24px' }}>What does a great day look like in terms of time?</p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginBottom: 28 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Daily Study Target: <span style={{ color: '#7c3aed' }}>{form.dailyStudyTargetMinutes} min ({Math.floor(form.dailyStudyTargetMinutes / 60)}h {form.dailyStudyTargetMinutes % 60}m)</span>
                  </label>
                  <input type="range" min={30} max={480} step={30}
                    value={form.dailyStudyTargetMinutes}
                    onChange={e => update('dailyStudyTargetMinutes', Number(e.target.value))}
                    style={{ width: '100%', accentColor: '#7c3aed' }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#374155', marginTop: 2 }}>
                    <span>30m</span><span>4h</span><span>8h</span>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Daily Deep Work Target: <span style={{ color: '#06b6d4' }}>{form.dailyDeepWorkTargetMinutes} min ({Math.floor(form.dailyDeepWorkTargetMinutes / 60)}h {form.dailyDeepWorkTargetMinutes % 60}m)</span>
                  </label>
                  <input type="range" min={60} max={600} step={30}
                    value={form.dailyDeepWorkTargetMinutes}
                    onChange={e => update('dailyDeepWorkTargetMinutes', Number(e.target.value))}
                    style={{ width: '100%', accentColor: '#06b6d4' }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#374155', marginTop: 2 }}>
                    <span>1h</span><span>5h</span><span>10h</span>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Daily Water Target: <span style={{ color: '#06b6d4' }}>{form.waterTargetGlasses} glasses</span>
                  </label>
                  <input type="range" min={4} max={12} step={1}
                    value={form.waterTargetGlasses}
                    onChange={e => update('waterTargetGlasses', Number(e.target.value))}
                    style={{ width: '100%', accentColor: '#06b6d4' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <Button variant="ghost" onClick={() => setStep(3)}>← Back</Button>
                <Button onClick={() => setStep(5)} style={{ flex: 1, justifyContent: 'center' }}>Almost done →</Button>
              </div>
            </div>
          )}

          {step === 5 && (
            <div style={{ animation: 'fadeIn 0.4s ease', textAlign: 'center' }}>
              <div style={{
                fontSize: 56, marginBottom: 20,
                animation: 'float 3s ease-in-out infinite',
                display: 'inline-block',
              }}>⚛️</div>
              <h2 style={{
                fontSize: 28, fontWeight: 700, margin: '0 0 12px', fontFamily: 'var(--font-display)',
                background: 'linear-gradient(135deg, #a78bfa, #22d3ee)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              }}>
                {form.name ? `You're ready, ${form.name}!` : "You're ready!"}
              </h2>
              <p style={{ color: '#64748b', fontSize: 14, lineHeight: 1.7, margin: '0 0 28px' }}>
                Your Habitus OS is configured. Everything is local-first — your data stays on your device.
                Build the habit of opening this every morning.
              </p>

              <div style={{
                display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 28, textAlign: 'left',
              }}>
                {[
                  { icon: '⚡', text: 'Start every day on the Today page' },
                  { icon: '🔬', text: 'Log research sessions in Research' },
                  { icon: '📝', text: 'Capture concept notes after study' },
                  { icon: '🪞', text: 'Journal every evening before sleep' },
                  { icon: '🗓️', text: 'Do weekly reviews every Sunday' },
                  { icon: '📊', text: 'Check Analytics for patterns' },
                ].map(tip => (
                  <div key={tip.text} style={{
                    display: 'flex', alignItems: 'flex-start', gap: 8, padding: '10px 12px',
                    background: 'rgba(255,255,255,0.03)', borderRadius: 10,
                    border: '1px solid rgba(255,255,255,0.05)',
                    fontSize: 12, color: '#64748b', lineHeight: 1.4,
                  }}>
                    <span style={{ fontSize: 14, flexShrink: 0 }}>{tip.icon}</span>
                    <span>{tip.text}</span>
                  </div>
                ))}
              </div>

              <Button onClick={handleComplete} size="lg" style={{ width: '100%', justifyContent: 'center' }}>
                🚀 &nbsp; Enter Habitus OS
              </Button>
            </div>
          )}
        </div>

        {/* Step indicators */}
        <div style={{
          padding: '16px 48px 24px',
          display: 'flex', justifyContent: 'center', gap: 8,
        }}>
          {steps.map((_, i) => (
            <div key={i} style={{
              width: i === step ? 24 : 8,
              height: 6,
              borderRadius: 3,
              background: i <= step
                ? 'linear-gradient(90deg, #7c3aed, #06b6d4)'
                : 'rgba(255,255,255,0.08)',
              transition: 'all 0.3s',
            }} />
          ))}
        </div>
      </div>
    </div>
  );
};
