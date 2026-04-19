import React from 'react';

export const fieldWrap: React.CSSProperties = { marginBottom: 14 };

export const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: 11, fontWeight: 600, color: '#64748b',
  textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 5,
};

export const inputStyle: React.CSSProperties = {
  width: '100%', padding: '7px 10px', borderRadius: 7,
  border: '1px solid rgba(255,255,255,0.1)', background: '#0f0f1a',
  color: '#e2e8f0', fontSize: 13, outline: 'none', boxSizing: 'border-box',
  transition: 'border-color 0.15s',
};

export const selectStyle: React.CSSProperties = {
  ...inputStyle, cursor: 'pointer',
};

interface FieldProps {
  label: string;
  children: React.ReactNode;
}

export function Field({ label, children }: FieldProps) {
  return (
    <div style={fieldWrap}>
      <label style={labelStyle}>{label}</label>
      {children}
    </div>
  );
}

interface TextInputProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
}

export function TextInput({ value, onChange, placeholder, required }: TextInputProps) {
  return (
    <input
      required={required}
      style={inputStyle}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      onFocus={(e) => { e.currentTarget.style.borderColor = '#6366f1'; }}
      onBlur={(e) => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; }}
    />
  );
}

interface TextAreaInputProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
}

export function TextAreaInput({ value, onChange, placeholder, rows = 3 }: TextAreaInputProps) {
  return (
    <textarea
      rows={rows}
      style={{ ...inputStyle, resize: 'vertical' }}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      onFocus={(e) => { e.currentTarget.style.borderColor = '#6366f1'; }}
      onBlur={(e) => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; }}
    />
  );
}

interface NumberInputProps {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
}

export function NumberInput({ value, onChange, min, max }: NumberInputProps) {
  return (
    <input
      type="number"
      min={min}
      max={max}
      style={inputStyle}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      onFocus={(e) => { e.currentTarget.style.borderColor = '#6366f1'; }}
      onBlur={(e) => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; }}
    />
  );
}

interface ToggleProps {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}

export function Toggle({ checked, onChange, label }: ToggleProps) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
      <div
        onClick={() => onChange(!checked)}
        style={{
          width: 36, height: 20, borderRadius: 10, position: 'relative',
          background: checked ? '#6366f1' : 'rgba(255,255,255,0.1)',
          transition: 'background 0.2s', flexShrink: 0,
        }}
      >
        <div style={{
          position: 'absolute', top: 3, left: checked ? 18 : 3,
          width: 14, height: 14, borderRadius: '50%', background: '#fff',
          transition: 'left 0.2s',
        }} />
      </div>
      <span style={{ fontSize: 12, color: '#94a3b8' }}>{label}</span>
    </label>
  );
}
