import React, { useState, useRef } from 'react';
import { useStore } from '../store/useStore';
import { Card, Button, StatCard } from '../components/ui';

export const SettingsPage: React.FC = () => {
  const { profile, updateProfile, exportData, importData, resetData } = useStore();
  const [form, setForm] = useState({
    name: profile.name,
    academicFocus: profile.academicFocus,
    dailyStudyTargetMinutes: profile.dailyStudyTargetMinutes,
    dailyDeepWorkTargetMinutes: profile.dailyDeepWorkTargetMinutes,
    waterTargetGlasses: profile.waterTargetGlasses,
    theme: profile.theme,
  });
  const [importText, setImportText] = useState('');
  const [saved, setSaved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = () => {
    updateProfile(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleExport = () => {
    const json = exportData();
    void json;
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `habitus-os-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    if (!importText.trim()) return;
    try {
      importData(importText);
      alert('Data imported successfully!');
      setImportText('');
    } catch {
      alert('Import failed. Please check the JSON format.');
    }
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      setImportText(text);
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    if (window.confirm('Are you sure? This will reset all your data to the default seed data. This cannot be undone.')) {
      resetData();
    }
  };

  const appStartDate = new Date(profile.startedAt);
  const daysUsing = Math.floor((Date.now() - appStartDate.getTime()) / (1000 * 60 * 60 * 24));

  return (
    <div style={{ padding: '28px 32px', maxWidth: 900, margin: '0 auto', animation: 'fadeIn 0.4s ease' }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{
          margin: 0, fontSize: 24, fontWeight: 700, fontFamily: 'var(--font-display)',
          background: 'linear-gradient(135deg, #64748b, #94a3b8)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>Settings</h1>
        <p style={{ margin: '4px 0 0', color: '#475569', fontSize: 13 }}>
          Personalize your Research Command Center
        </p>
      </div>

      {/* App Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 24 }}>
        <StatCard label="Days Using App" value={daysUsing} color="#7c3aed" icon="📅" />
        <StatCard label="Version" value="1.0.0" color="#06b6d4" icon="⚡" />
        <StatCard label="Storage" value="Local" color="#10b981" icon="🔒" />
      </div>

      {/* Profile Settings */}
      <Card style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0', marginBottom: 18, fontFamily: 'var(--font-display)' }}>
          👤 Profile
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Name</label>
            <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Your name" style={{ maxWidth: 320 }} />
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Academic Focus</label>
            <input value={form.academicFocus} onChange={e => setForm(f => ({ ...f, academicFocus: e.target.value }))} placeholder="e.g., Physics PhD, Computational Materials Science" />
          </div>
        </div>
      </Card>

      {/* Daily Targets */}
      <Card style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0', marginBottom: 18, fontFamily: 'var(--font-display)' }}>
          🎯 Daily Targets
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Daily Study Target: <span style={{ color: '#7c3aed' }}>{form.dailyStudyTargetMinutes}min ({Math.floor(form.dailyStudyTargetMinutes / 60)}h {form.dailyStudyTargetMinutes % 60}m)</span>
            </label>
            <input
              type="range" min={30} max={480} step={30}
              value={form.dailyStudyTargetMinutes}
              onChange={e => setForm(f => ({ ...f, dailyStudyTargetMinutes: Number(e.target.value) }))}
              style={{ width: '100%', maxWidth: 400, accentColor: '#7c3aed' }}
            />
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Daily Deep Work Target: <span style={{ color: '#06b6d4' }}>{form.dailyDeepWorkTargetMinutes}min ({Math.floor(form.dailyDeepWorkTargetMinutes / 60)}h {form.dailyDeepWorkTargetMinutes % 60}m)</span>
            </label>
            <input
              type="range" min={60} max={600} step={30}
              value={form.dailyDeepWorkTargetMinutes}
              onChange={e => setForm(f => ({ ...f, dailyDeepWorkTargetMinutes: Number(e.target.value) }))}
              style={{ width: '100%', maxWidth: 400, accentColor: '#06b6d4' }}
            />
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Daily Water Target: <span style={{ color: '#06b6d4' }}>{form.waterTargetGlasses} glasses</span>
            </label>
            <input
              type="range" min={4} max={12} step={1}
              value={form.waterTargetGlasses}
              onChange={e => setForm(f => ({ ...f, waterTargetGlasses: Number(e.target.value) }))}
              style={{ width: '100%', maxWidth: 300, accentColor: '#06b6d4' }}
            />
          </div>
        </div>

        <div style={{ marginTop: 20 }}>
          <Button onClick={handleSave}>
            {saved ? '✓ Saved!' : 'Save Settings'}
          </Button>
        </div>
      </Card>

      {/* Privacy & Data */}
      <Card style={{ marginBottom: 20, background: 'rgba(16,185,129,0.04)', borderColor: 'rgba(16,185,129,0.15)' }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: '#10b981', marginBottom: 14, fontFamily: 'var(--font-display)' }}>
          🔒 Local-First Privacy
        </div>
        <p style={{ fontSize: 13, color: '#64748b', lineHeight: 1.7, margin: '0 0 14px' }}>
          Habitus OS is <strong style={{ color: '#34d399' }}>100% local-first</strong>. All your data — tasks, journals, research notes, habits, focus sessions — 
          is stored only in your browser's local storage. No servers, no accounts, no tracking. 
          Your research and personal reflections never leave your device.
        </p>
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          {['No cloud', 'No analytics', 'No accounts', 'No ads', 'Your data only'].map(item => (
            <span key={item} style={{
              fontSize: 11, padding: '3px 10px', borderRadius: '99px', fontWeight: 600,
              background: 'rgba(16,185,129,0.1)', color: '#34d399', border: '1px solid rgba(16,185,129,0.2)',
            }}>✓ {item}</span>
          ))}
        </div>
      </Card>

      {/* Export / Import */}
      <Card style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0', marginBottom: 18, fontFamily: 'var(--font-display)' }}>
          💾 Data Backup & Restore
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          {/* Export */}
          <div>
            <div style={{ fontSize: 12, color: '#64748b', marginBottom: 10, lineHeight: 1.5 }}>
              Export all your data as a JSON file. Keep this as a backup or use it to transfer to another device.
            </div>
            <Button onClick={handleExport} variant="success">
              ⬇️ Export Data (JSON)
            </Button>
          </div>

          {/* Import */}
          <div>
            <div style={{ fontSize: 12, color: '#64748b', marginBottom: 10, lineHeight: 1.5 }}>
              Import previously exported data. This will merge with your current data.
            </div>
            <div style={{ display: 'flex', gap: 8, flexDirection: 'column' }}>
              <input
                type="file" accept=".json" ref={fileInputRef}
                onChange={handleFileImport}
                style={{ display: 'none' }}
              />
              <Button variant="secondary" onClick={() => fileInputRef.current?.click()}>
                📁 Choose File
              </Button>
              {importText && (
                <>
                  <div style={{ fontSize: 11, color: '#10b981' }}>
                    ✓ File loaded ({importText.length.toLocaleString()} characters)
                  </div>
                  <Button onClick={handleImport} variant="secondary">
                    ⬆️ Import Data
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Danger Zone */}
      <Card style={{ borderColor: 'rgba(244,63,94,0.2)', background: 'rgba(244,63,94,0.04)' }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: '#f43f5e', marginBottom: 14, fontFamily: 'var(--font-display)' }}>
          ⚠️ Danger Zone
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 500, color: '#e2e8f0', marginBottom: 4 }}>Reset to Default Data</div>
            <div style={{ fontSize: 12, color: '#64748b' }}>
              This will clear all your data and restore the seed data. Export first if you want to keep your work.
            </div>
          </div>
          <Button variant="danger" onClick={handleReset}>
            🗑️ Reset All Data
          </Button>
        </div>
      </Card>

      {/* About */}
      <div style={{ textAlign: 'center', padding: '24px', marginTop: 8 }}>
        <div style={{
          fontSize: 20, fontWeight: 700, fontFamily: 'var(--font-display)',
          background: 'linear-gradient(135deg, #a78bfa, #22d3ee)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          marginBottom: 6,
        }}>Habitus OS v1.0</div>
        <div style={{ fontSize: 12, color: '#374151' }}>
          Research & Study Command Center · Built for Physics Researchers & Educational Creators
        </div>
        <div style={{ fontSize: 11, color: '#1e293b', marginTop: 4 }}>
          React + TypeScript + Zustand · 100% Local-First
        </div>
      </div>
    </div>
  );
};
