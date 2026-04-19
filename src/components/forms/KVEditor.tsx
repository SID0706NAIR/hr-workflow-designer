import type { KVPair } from '../../types/workflow';

interface Props {
  pairs: KVPair[];
  onChange: (pairs: KVPair[]) => void;
  label?: string;
}

export function KVEditor({ pairs, onChange, label = 'Custom Fields' }: Props) {
  const update = (i: number, field: 'key' | 'value', val: string) => {
    const next = pairs.map((p, idx) => idx === i ? { ...p, [field]: val } : p);
    onChange(next);
  };
  const add = () => onChange([...pairs, { key: '', value: '' }]);
  const remove = (i: number) => onChange(pairs.filter((_, idx) => idx !== i));

  return (
    <div>
      <label style={labelStyle}>{label}</label>
      {pairs.map((p, i) => (
        <div key={i} style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
          <input
            placeholder="Key"
            value={p.key}
            onChange={(e) => update(i, 'key', e.target.value)}
            style={{ ...inputStyle, flex: 1 }}
          />
          <input
            placeholder="Value"
            value={p.value}
            onChange={(e) => update(i, 'value', e.target.value)}
            style={{ ...inputStyle, flex: 1 }}
          />
          <button onClick={() => remove(i)} style={removeBtnStyle}>×</button>
        </div>
      ))}
      <button onClick={add} style={addBtnStyle}>+ Add field</button>
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: 11, fontWeight: 600, color: '#64748b',
  textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6,
};

const inputStyle: React.CSSProperties = {
  padding: '6px 8px', borderRadius: 6, border: '1px solid rgba(255,255,255,0.1)',
  background: '#0f0f1a', color: '#e2e8f0', fontSize: 12, outline: 'none',
};

const removeBtnStyle: React.CSSProperties = {
  background: 'none', border: '1px solid rgba(255,255,255,0.08)',
  color: '#666', cursor: 'pointer', borderRadius: 6, width: 28, fontSize: 16,
};

const addBtnStyle: React.CSSProperties = {
  background: 'rgba(99,102,241,0.1)', border: '1px dashed rgba(99,102,241,0.3)',
  color: '#6366f1', cursor: 'pointer', borderRadius: 6, padding: '4px 10px',
  fontSize: 11, fontWeight: 600, width: '100%',
};
