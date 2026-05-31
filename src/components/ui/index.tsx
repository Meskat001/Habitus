import React, { useEffect } from 'react';

// ============================================================
// CARD
// ============================================================

interface CardProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
  glow?: 'violet' | 'cyan' | 'emerald' | 'gold' | 'rose' | 'none';
  gradient?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children, className = '', style, onClick, glow = 'none', gradient = false
}) => {
  const glowMap = {
    violet: '0 0 24px rgba(124,58,237,0.2)',
    cyan: '0 0 24px rgba(6,182,212,0.2)',
    emerald: '0 0 24px rgba(16,185,129,0.2)',
    gold: '0 0 24px rgba(245,158,11,0.2)',
    rose: '0 0 24px rgba(244,63,94,0.2)',
    none: 'none',
  };

  return (
    <div
      className={`card-premium ${className}`}
      style={{
        padding: '20px',
        boxShadow: glowMap[glow],
        cursor: onClick ? 'pointer' : undefined,
        background: gradient
          ? 'linear-gradient(135deg, rgba(17,24,39,0.95) 0%, rgba(30,27,75,0.6) 100%)'
          : 'rgba(17,24,39,0.85)',
        ...style,
      }}
      onClick={onClick}
    >
      {children}
    </div>
  );
};

// ============================================================
// BUTTON
// ============================================================

interface ButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'success' | 'gold';
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  style?: React.CSSProperties;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children, variant = 'primary', size = 'md', onClick, disabled, className = '', type = 'button', style, icon
}) => {
  const sizeMap = {
    sm: { padding: '6px 12px', fontSize: '12px', borderRadius: '7px' },
    md: { padding: '9px 16px', fontSize: '13px', borderRadius: '9px' },
    lg: { padding: '12px 24px', fontSize: '14px', borderRadius: '11px' },
  };

  const variantMap = {
    primary: {
      background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
      color: '#fff',
      border: 'none',
      boxShadow: '0 4px 16px rgba(124,58,237,0.3)',
    },
    secondary: {
      background: 'rgba(124,58,237,0.12)',
      color: '#a78bfa',
      border: '1px solid rgba(124,58,237,0.25)',
    },
    ghost: {
      background: 'transparent',
      color: '#94a3b8',
      border: '1px solid rgba(255,255,255,0.08)',
    },
    danger: {
      background: 'rgba(244,63,94,0.12)',
      color: '#fb7185',
      border: '1px solid rgba(244,63,94,0.25)',
    },
    success: {
      background: 'rgba(16,185,129,0.12)',
      color: '#34d399',
      border: '1px solid rgba(16,185,129,0.25)',
    },
    gold: {
      background: 'rgba(245,158,11,0.12)',
      color: '#fbbf24',
      border: '1px solid rgba(245,158,11,0.25)',
    },
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={className}
      style={{
        ...sizeMap[size],
        ...variantMap[variant],
        fontWeight: 500,
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        transition: 'all 0.2s',
        fontFamily: 'var(--font-body)',
        ...style,
      }}
      onMouseEnter={e => {
        if (!disabled) (e.currentTarget as HTMLButtonElement).style.opacity = '0.85';
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLButtonElement).style.opacity = '1';
      }}
    >
      {icon && <span>{icon}</span>}
      {children}
    </button>
  );
};

// ============================================================
// BADGE / TAG
// ============================================================

interface BadgeProps {
  children: React.ReactNode;
  color?: 'violet' | 'cyan' | 'emerald' | 'gold' | 'rose' | 'indigo' | 'slate';
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({ children, color = 'violet', size = 'sm' }) => {
  const colors = {
    violet: { bg: 'rgba(124,58,237,0.15)', color: '#a78bfa', border: 'rgba(124,58,237,0.3)' },
    cyan: { bg: 'rgba(6,182,212,0.15)', color: '#22d3ee', border: 'rgba(6,182,212,0.3)' },
    emerald: { bg: 'rgba(16,185,129,0.15)', color: '#34d399', border: 'rgba(16,185,129,0.3)' },
    gold: { bg: 'rgba(245,158,11,0.15)', color: '#fbbf24', border: 'rgba(245,158,11,0.3)' },
    rose: { bg: 'rgba(244,63,94,0.15)', color: '#fb7185', border: 'rgba(244,63,94,0.3)' },
    indigo: { bg: 'rgba(79,70,229,0.15)', color: '#818cf8', border: 'rgba(79,70,229,0.3)' },
    slate: { bg: 'rgba(100,116,139,0.15)', color: '#94a3b8', border: 'rgba(100,116,139,0.3)' },
  };
  const c = colors[color];
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center',
      padding: size === 'sm' ? '2px 8px' : '4px 10px',
      borderRadius: '99px',
      fontSize: size === 'sm' ? '11px' : '12px',
      fontWeight: 600,
      letterSpacing: '0.02em',
      background: c.bg,
      color: c.color,
      border: `1px solid ${c.border}`,
    }}>
      {children}
    </span>
  );
};

// ============================================================
// PROGRESS BAR
// ============================================================

interface ProgressBarProps {
  value: number; // 0-100
  color?: string;
  height?: number;
  showLabel?: boolean;
  label?: string;
  glow?: boolean;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value, color = '#7c3aed', height = 4, showLabel = false, label, glow = false
}) => {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div>
      {showLabel && (
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 11, color: '#64748b' }}>
          <span>{label}</span>
          <span style={{ color: '#94a3b8', fontWeight: 600 }}>{clamped}%</span>
        </div>
      )}
      <div style={{ height, background: 'rgba(255,255,255,0.06)', borderRadius: height, overflow: 'hidden' }}>
        <div style={{
          height: '100%',
          width: `${clamped}%`,
          background: color,
          borderRadius: height,
          transition: 'width 0.6s cubic-bezier(0.4,0,0.2,1)',
          boxShadow: glow ? `0 0 8px ${color}80` : undefined,
        }} />
      </div>
    </div>
  );
};

// ============================================================
// SECTION HEADER
// ============================================================

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  icon?: string;
  gradient?: boolean;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title, subtitle, action, icon, gradient = false
}) => (
  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
    <div>
      <h2 style={{
        margin: 0,
        fontSize: 20,
        fontWeight: 700,
        fontFamily: 'var(--font-display)',
        ...(gradient ? {
          background: 'linear-gradient(135deg, #a78bfa, #22d3ee)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        } : { color: '#f1f5f9' }),
        display: 'flex', alignItems: 'center', gap: 8,
      }}>
        {icon && <span>{icon}</span>}
        {title}
      </h2>
      {subtitle && (
        <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748b' }}>{subtitle}</p>
      )}
    </div>
    {action && <div>{action}</div>}
  </div>
);

// ============================================================
// STAT CARD
// ============================================================

interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
  icon?: string;
  trend?: 'up' | 'down' | 'flat';
  color?: string;
  gradient?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label, value, sub, icon, trend, color = '#7c3aed', gradient
}) => (
  <div style={{
    padding: '18px 20px',
    background: gradient || 'rgba(17,24,39,0.8)',
    border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: 14,
    position: 'relative',
    overflow: 'hidden',
  }}>
    <div style={{
      position: 'absolute', top: 0, left: 0, right: 0, height: 2,
      background: `linear-gradient(90deg, transparent, ${color}80, transparent)`,
    }} />
    {icon && (
      <div style={{ fontSize: 20, marginBottom: 8 }}>{icon}</div>
    )}
    <div style={{
      fontSize: 28, fontWeight: 700,
      fontFamily: 'var(--font-display)',
      color: color,
      lineHeight: 1,
    }}>{value}</div>
    <div style={{ fontSize: 12, color: '#64748b', marginTop: 4, fontWeight: 500 }}>{label}</div>
    {sub && <div style={{ fontSize: 11, color: '#475569', marginTop: 2 }}>{sub}</div>}
    {trend && (
      <div style={{
        position: 'absolute', top: 16, right: 16,
        fontSize: 16,
      }}>
        {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'}
      </div>
    )}
  </div>
);

// ============================================================
// INPUT
// ============================================================

interface InputProps {
  label?: string;
  placeholder?: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
  multiline?: boolean;
  rows?: number;
  className?: string;
}

export const Input: React.FC<InputProps> = ({
  label, placeholder, value, onChange, type = 'text', required, multiline, rows = 3, className
}) => (
  <div className={className}>
    {label && (
      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#64748b', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
        {label}
      </label>
    )}
    {multiline ? (
      <textarea
        placeholder={placeholder}
        value={value}
        onChange={e => onChange(e.target.value)}
        rows={rows}
        required={required}
        style={{ resize: 'vertical', minHeight: rows * 24 + 16 }}
      />
    ) : (
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={e => onChange(e.target.value)}
        required={required}
      />
    )}
  </div>
);

// ============================================================
// SELECT
// ============================================================

interface SelectProps {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}

export const Select: React.FC<SelectProps> = ({ label, value, onChange, options }) => (
  <div>
    {label && (
      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#64748b', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
        {label}
      </label>
    )}
    <select value={value} onChange={e => onChange(e.target.value)}>
      {options.map(o => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  </div>
);

// ============================================================
// MODAL
// ============================================================

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  width?: number;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, width = 560 }) => {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    if (isOpen) document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 200,
        background: 'rgba(0,0,0,0.75)',
        backdropFilter: 'blur(8px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 20,
        animation: 'fadeIn 0.2s ease',
      }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{
        width: '100%', maxWidth: width,
        background: 'linear-gradient(135deg, #0f172a 0%, #1a1040 100%)',
        border: '1px solid rgba(124,58,237,0.25)',
        borderRadius: 20,
        overflow: 'hidden',
        boxShadow: '0 24px 80px rgba(0,0,0,0.8), 0 0 40px rgba(124,58,237,0.15)',
        maxHeight: '90vh',
        display: 'flex', flexDirection: 'column',
      }}>
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: 'rgba(124,58,237,0.05)',
        }}>
          <h3 style={{
            margin: 0, fontSize: 16, fontWeight: 700,
            fontFamily: 'var(--font-display)',
            background: 'linear-gradient(135deg, #a78bfa, #22d3ee)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>{title}</h3>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 8, color: '#64748b', cursor: 'pointer',
              width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 16, fontFamily: 'var(--font-body)',
            }}
          >×</button>
        </div>
        <div style={{ padding: 24, overflowY: 'auto' }}>
          {children}
        </div>
      </div>
    </div>
  );
};

// ============================================================
// TABS
// ============================================================

interface TabsProps {
  tabs: { id: string; label: string; icon?: string }[];
  active: string;
  onChange: (id: string) => void;
}

export const Tabs: React.FC<TabsProps> = ({ tabs, active, onChange }) => (
  <div style={{
    display: 'flex', gap: 4,
    background: 'rgba(0,0,0,0.3)',
    padding: 4, borderRadius: 12,
    border: '1px solid rgba(255,255,255,0.06)',
    flexWrap: 'wrap',
  }}>
    {tabs.map(tab => (
      <button
        key={tab.id}
        onClick={() => onChange(tab.id)}
        style={{
          padding: '8px 16px',
          borderRadius: 8,
          border: 'none',
          fontSize: 13,
          fontWeight: 500,
          cursor: 'pointer',
          fontFamily: 'var(--font-body)',
          transition: 'all 0.2s',
          display: 'flex', alignItems: 'center', gap: 6,
          ...(active === tab.id ? {
            background: 'linear-gradient(135deg, rgba(124,58,237,0.3), rgba(79,70,229,0.3))',
            color: '#a78bfa',
            outline: '1px solid rgba(124,58,237,0.3)',
            boxShadow: '0 0 16px rgba(124,58,237,0.2)',
          } : {
            background: 'transparent',
            color: '#64748b',
          }),
        }}
      >
        {tab.icon && <span>{tab.icon}</span>}
        {tab.label}
      </button>
    ))}
  </div>
);

// ============================================================
// STAR RATING
// ============================================================

interface StarRatingProps {
  value: number;
  onChange?: (v: number) => void;
  max?: number;
}

export const StarRating: React.FC<StarRatingProps> = ({ value, onChange, max = 5 }) => (
  <div style={{ display: 'flex', gap: 4 }}>
    {Array.from({ length: max }, (_, i) => (
      <button
        key={i}
        onClick={() => onChange?.(i + 1)}
        style={{
          background: 'none', border: 'none', cursor: onChange ? 'pointer' : 'default',
          color: i < value ? '#f59e0b' : '#374151',
          fontSize: 16, padding: 0,
        }}
      >★</button>
    ))}
  </div>
);

// ============================================================
// MOOD SELECTOR
// ============================================================

interface MoodSelectorProps {
  value?: number;
  onChange: (v: number) => void;
}

export const MoodSelector: React.FC<MoodSelectorProps> = ({ value, onChange }) => {
  const moods = ['😔', '😐', '🙂', '😊', '🤩'];
  return (
    <div style={{ display: 'flex', gap: 8 }}>
      {moods.map((m, i) => (
        <button
          key={i}
          onClick={() => onChange(i + 1)}
          style={{
            fontSize: 24, background: 'none', border: 'none',
            cursor: 'pointer', padding: '4px 6px', borderRadius: 8,
            transition: 'all 0.15s',
            opacity: value === i + 1 ? 1 : 0.4,
            transform: value === i + 1 ? 'scale(1.25)' : 'scale(1)',
            backgroundColor: value === i + 1 ? 'rgba(124,58,237,0.15)' : 'transparent',
          }}
        >{m}</button>
      ))}
    </div>
  );
};

// ============================================================
// EMPTY STATE
// ============================================================

interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description, action }) => (
  <div style={{
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    justifyContent: 'center', padding: '48px 24px', textAlign: 'center',
  }}>
    {icon && <div style={{ fontSize: 40, marginBottom: 12 }}>{icon}</div>}
    <div style={{ fontSize: 15, fontWeight: 600, color: '#475569', marginBottom: 6 }}>{title}</div>
    {description && <div style={{ fontSize: 13, color: '#334155', maxWidth: 300 }}>{description}</div>}
    {action && <div style={{ marginTop: 16 }}>{action}</div>}
  </div>
);

// ============================================================
// TOOLTIP WRAPPER
// ============================================================

export const Tooltip: React.FC<{ children: React.ReactNode; content: string }> = ({ children, content }) => (
  <div className="tooltip" style={{ display: 'inline-flex', position: 'relative' }}>
    {children}
    <div className="tooltip-content">{content}</div>
  </div>
);

// ============================================================
// CHECKBOX
// ============================================================

interface CheckboxProps {
  checked: boolean;
  onChange: () => void;
  label?: string;
  color?: string;
}

export const Checkbox: React.FC<CheckboxProps> = ({ checked, onChange, label, color = '#7c3aed' }) => (
  <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', userSelect: 'none' }}>
    <div
      onClick={onChange}
      className={`checkbox-custom ${checked ? 'checked' : ''}`}
      style={checked ? { background: `linear-gradient(135deg, ${color}, #4f46e5)` } : undefined}
    >
      {checked && <span style={{ color: '#fff', fontSize: 11, lineHeight: 1 }}>✓</span>}
    </div>
    {label && <span style={{ fontSize: 13, color: '#94a3b8' }}>{label}</span>}
  </label>
);
