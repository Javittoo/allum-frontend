import React from 'react';

export const G = '#0F6E56';
export const GL = '#E1F5EE';

export function Avatar({ name, size, color, textColor }) {
  name = name || '';
  size = size || 36;
  const initials = name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: color || GL, color: textColor || G,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.36, fontWeight: 600, flexShrink: 0,
    }}>{initials}</div>
  );
}

export function Button({ children, onClick, variant, size, style, disabled }) {
  variant = variant || 'primary';
  size = size || 'md';
  style = style || {};
  const base = {
    border: 'none', borderRadius: 12,
    cursor: disabled ? 'not-allowed' : 'pointer',
    fontWeight: 500, fontFamily: 'inherit',
    transition: 'opacity 0.15s', opacity: disabled ? 0.5 : 1,
  };
  const variants = {
    primary: { background: G, color: 'white' },
    outline: { background: 'white', color: G, border: '1.5px solid ' + G },
    ghost: { background: 'transparent', color: G },
    danger: { background: '#FEE2E2', color: '#A32D2D' },
  };
  const sizes = {
    sm: { padding: '6px 12px', fontSize: 13 },
    md: { padding: '11px 20px', fontSize: 14 },
    lg: { padding: '14px 24px', fontSize: 16 },
    full: { padding: '13px', fontSize: 15, width: '100%' },
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={Object.assign({}, base, variants[variant], sizes[size], style)}
    >
      {children}
    </button>
  );
}

export function Input({ label, value, onChange, type, placeholder, error }) {
  type = type || 'text';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      {label && (
        <label style={{ fontSize: 12, color: '#888', fontWeight: 500 }}>{label}</label>
      )}
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          padding: '10px 14px',
          border: '1px solid ' + (error ? '#E24B4A' : '#E8E6E0'),
          borderRadius: 10, fontSize: 14, outline: 'none',
          fontFamily: 'inherit', background: 'white', color: '#1a1a1a',
        }}
      />
      {error && <span style={{ fontSize: 12, color: '#E24B4A' }}>{error}</span>}
    </div>
  );
}

export function Card({ children, style, border }) {
  style = style || {};
  return (
    <div style={Object.assign({
      background: 'white', borderRadius: 16, padding: '1.25rem',
      border: '1px solid ' + (border || '#E8E6E0'),
    }, style)}>
      {children}
    </div>
  );
}

export function Badge({ children, color, bg }) {
  color = color || G;
  bg = bg || GL;
  return (
    <span style={{
      background: bg, color: color, fontSize: 11,
      padding: '3px 9px', borderRadius: 20, fontWeight: 500,
    }}>
      {children}
    </span>
  );
}

export function Spinner() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '3rem' }}>
      <div style={{
        width: 32, height: 32, borderRadius: '50%',
        border: '3px solid ' + GL, borderTopColor: G,
        animation: 'spin 0.7s linear infinite',
      }} />
      <style>{'@keyframes spin { to { transform: rotate(360deg); } }'}</style>
    </div>
  );
}

export function Logo({ size }) {
  size = size || 24;
  return (
    <span style={{
      fontFamily: "'DM Serif Display', serif",
      fontSize: size, color: G, letterSpacing: '-0.5px',
    }}>
      Allum
    </span>
  );
}

export function ScoreDots({ score, size }) {
  size = size || 10;
  const color = score >= 4 ? G : score >= 3 ? '#F59E0B' : '#E24B4A';
  return (
    <div style={{ display: 'flex', gap: 3 }}>
      {[1,2,3,4,5].map(i => (
        <div key={i} style={{
          width: size, height: size, borderRadius: '50%',
          background: i <= score ? color : '#E8E6E0',
        }} />
      ))}
    </div>
  );
}

export function ProgressBar({ value, height, color }) {
  height = height || 6;
  color = color || G;
  return (
    <div style={{ height: height, background: '#F0EEE8', borderRadius: height, overflow: 'hidden' }}>
      <div style={{
        width: Math.min(value, 100) + '%', height: '100%',
        background: color, borderRadius: height, transition: 'width 0.5s ease',
      }} />
    </div>
  );
}

export function StatCard({ label, value, sub, alert }) {
  return (
    <Card border={alert ? '#FEE2E2' : undefined}>
      <p style={{ fontSize: 12, color: '#888', margin: '0 0 6px' }}>{label}</p>
      <p style={{ fontSize: 26, fontWeight: 600, margin: '0 0 4px', color: alert ? '#A32D2D' : '#1a1a1a' }}>{value}</p>
      {sub && (
        <p style={{ fontSize: 11, color: alert ? '#A32D2D' : G, margin: 0 }}>
          {alert ? '⚠ ' : '↑ '}{sub}
        </p>
      )}
    </Card>
  );
}