'use client';
import { ReactNode, useState } from 'react';

// ─── Button ──────────────────────────────────────────────
type BtnVariant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'success';
export function Button({ children, onClick, variant = 'primary', disabled, type = 'button', fullWidth, size = 'md' }: {
  children: ReactNode; onClick?: () => void; variant?: BtnVariant;
  disabled?: boolean; type?: 'button' | 'submit'; fullWidth?: boolean; size?: 'sm' | 'md';
}) {
  const base: React.CSSProperties = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
    fontWeight: 500, borderRadius: 'var(--radius-sm)', cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.45 : 1, transition: 'all 0.15s ease', border: 'none',
    width: fullWidth ? '100%' : 'auto', whiteSpace: 'nowrap',
    padding: size === 'sm' ? '6px 12px' : '9px 16px',
    fontSize: size === 'sm' ? '12px' : '13px',
  };
  const variants: Record<BtnVariant, React.CSSProperties> = {
    primary: { background: 'var(--accent)', color: '#fff', boxShadow: '0 0 20px rgba(79,142,247,0.25)' },
    secondary: { background: 'var(--surface-3)', color: 'var(--text-1)', border: '1px solid var(--border-2)' },
    danger: { background: 'rgba(239,68,68,0.12)', color: 'var(--red)', border: '1px solid rgba(239,68,68,0.25)' },
    ghost: { background: 'transparent', color: 'var(--text-2)', border: '1px solid var(--border)' },
    success: { background: 'rgba(16,201,128,0.12)', color: 'var(--green)', border: '1px solid rgba(16,201,128,0.25)' },
  };
  return <button type={type} onClick={onClick} disabled={disabled} style={{ ...base, ...variants[variant] }}>{children}</button>;
}

// ─── Input ───────────────────────────────────────────────
export function Input({ label, type = 'text', value, onChange, placeholder, required, icon }: {
  label?: string; type?: string; value: string; onChange: (v: string) => void;
  placeholder?: string; required?: boolean; icon?: string;
}) {
  return (
    <div style={{ marginBottom: '14px' }}>
      {label && <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'var(--text-2)', marginBottom: '6px', letterSpacing: '0.3px' }}>{label}</label>}
      <div style={{ position: 'relative' }}>
        {icon && <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontSize: '14px', pointerEvents: 'none' }}>{icon}</span>}
        <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} required={required}
          style={{ width: '100%', padding: icon ? '10px 14px 10px 36px' : '10px 14px', background: 'var(--surface-1)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: 'var(--text-1)', fontSize: '13px', outline: 'none', transition: 'border-color 0.15s', boxSizing: 'border-box' }}
          onFocus={e => e.target.style.borderColor = 'var(--accent)'}
          onBlur={e => e.target.style.borderColor = 'var(--border)'}
        />
      </div>
    </div>
  );
}

// ─── Select ──────────────────────────────────────────────
export function Select({ label, value, onChange, options }: {
  label?: string; value: string; onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div style={{ marginBottom: '14px' }}>
      {label && <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'var(--text-2)', marginBottom: '6px', letterSpacing: '0.3px' }}>{label}</label>}
      <select value={value} onChange={e => onChange(e.target.value)}
        style={{ width: '100%', padding: '10px 14px', background: 'var(--surface-1)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: 'var(--text-1)', fontSize: '13px', outline: 'none', boxSizing: 'border-box', cursor: 'pointer' }}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

// ─── Card ────────────────────────────────────────────────
export function Card({ children, style, onClick, hover }: { children: ReactNode; style?: React.CSSProperties; onClick?: () => void; hover?: boolean }) {
  const [hov, setHov] = useState(false);
  return (
    <div onClick={onClick}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ background: 'var(--surface-2)', border: `1px solid ${hov && hover ? 'var(--border-2)' : 'var(--border)'}`, borderRadius: 'var(--radius)', padding: '20px', transition: 'all 0.15s', cursor: onClick ? 'pointer' : 'default', transform: hov && hover ? 'translateY(-1px)' : 'none', ...style }}>
      {children}
    </div>
  );
}

// ─── Badge ───────────────────────────────────────────────
type BadgeColor = 'green' | 'yellow' | 'red' | 'blue' | 'gray' | 'purple';
export function Badge({ children, color = 'gray' }: { children: ReactNode; color?: BadgeColor }) {
  const colors: Record<BadgeColor, { bg: string; text: string; border: string }> = {
    green:  { bg: 'rgba(16,201,128,0.1)',  text: '#10C980', border: 'rgba(16,201,128,0.2)' },
    yellow: { bg: 'rgba(245,166,35,0.1)',  text: '#F5A623', border: 'rgba(245,166,35,0.2)' },
    red:    { bg: 'rgba(239,68,68,0.1)',   text: '#EF4444', border: 'rgba(239,68,68,0.2)' },
    blue:   { bg: 'rgba(79,142,247,0.1)',  text: '#4F8EF7', border: 'rgba(79,142,247,0.2)' },
    gray:   { bg: 'rgba(138,155,181,0.1)', text: '#8A9BB5', border: 'rgba(138,155,181,0.2)' },
    purple: { bg: 'rgba(123,92,246,0.1)',  text: '#7B5CF6', border: 'rgba(123,92,246,0.2)' },
  };
  const c = colors[color];
  return (
    <span style={{ background: c.bg, color: c.text, border: `1px solid ${c.border}`, fontSize: '11px', fontWeight: 600, padding: '2px 8px', borderRadius: '20px', display: 'inline-block', letterSpacing: '0.3px' }}>
      {children}
    </span>
  );
}

// ─── Modal ───────────────────────────────────────────────
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)', animation: 'fadeUp 0.2s ease' }}>
      <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border-2)', borderRadius: '16px', padding: '28px', width: '100%', maxWidth: '460px', maxHeight: '90vh', overflowY: 'auto', boxShadow: 'var(--shadow)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '22px' }}>
          <h2 style={{ color: 'var(--text-1)', fontSize: '15px', fontWeight: 600 }}>{title}</h2>
          <button onClick={onClose} style={{ background: 'var(--surface-3)', border: '1px solid var(--border)', color: 'var(--text-2)', fontSize: '16px', cursor: 'pointer', width: '28px', height: '28px', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── Empty State ─────────────────────────────────────────
export function EmptyState({ icon, title, message, action }: { icon: string; title: string; message: string; action?: ReactNode }) {
  return (
    <div style={{ textAlign: 'center', padding: '60px 20px', animation: 'fadeUp 0.3s ease' }}>
      <div style={{ fontSize: '40px', marginBottom: '14px', filter: 'grayscale(0.3)' }}>{icon}</div>
      <p style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-1)', marginBottom: '6px' }}>{title}</p>
      <p style={{ fontSize: '13px', color: 'var(--text-3)', marginBottom: action ? '20px' : '0' }}>{message}</p>
      {action}
    </div>
  );
}

// ─── Stat Card ───────────────────────────────────────────
export function StatCard({ label, value, sub, color, icon }: { label: string; value: string | number; sub?: string; color?: string; icon?: string }) {
  return (
    <Card>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '10px' }}>
        <p style={{ fontSize: '11px', fontWeight: 500, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.8px' }}>{label}</p>
        {icon && <span style={{ fontSize: '16px' }}>{icon}</span>}
      </div>
      <p style={{ fontSize: '26px', fontWeight: 600, color: color || 'var(--text-1)', lineHeight: 1, letterSpacing: '-0.5px' }}>{value}</p>
      {sub && <p style={{ fontSize: '12px', color: 'var(--text-3)', marginTop: '6px' }}>{sub}</p>}
    </Card>
  );
}

// ─── Section Header ──────────────────────────────────────
export function PageHeader({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
      <div>
        <h1 style={{ fontSize: '20px', fontWeight: 600, color: 'var(--text-1)', letterSpacing: '-0.3px' }}>{title}</h1>
        {sub && <p style={{ fontSize: '12px', color: 'var(--text-3)', marginTop: '3px' }}>{sub}</p>}
      </div>
      {action}
    </div>
  );
}

// ─── Progress Bar ────────────────────────────────────────
export function ProgressBar({ value, color, height = 6 }: { value: number; color?: string; height?: number }) {
  return (
    <div style={{ background: 'var(--surface-3)', borderRadius: '100px', height: `${height}px`, overflow: 'hidden' }}>
      <div style={{ height: '100%', width: `${Math.min(value, 100)}%`, background: color || 'var(--accent)', borderRadius: '100px', transition: 'width 0.8s cubic-bezier(0.4,0,0.2,1)' }} />
    </div>
  );
}

// ─── Filter Tabs ─────────────────────────────────────────
export function FilterTabs({ options, value, onChange }: { options: { value: string; label: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div style={{ display: 'flex', gap: '4px', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '4px', width: 'fit-content', marginBottom: '20px' }}>
      {options.map(o => (
        <button key={o.value} onClick={() => onChange(o.value)}
          style={{ padding: '5px 14px', borderRadius: '6px', border: 'none', fontSize: '12px', fontWeight: 500, cursor: 'pointer', transition: 'all 0.15s', background: value === o.value ? 'var(--surface-3)' : 'transparent', color: value === o.value ? 'var(--text-1)' : 'var(--text-3)', boxShadow: value === o.value ? '0 1px 4px rgba(0,0,0,0.3)' : 'none' }}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
