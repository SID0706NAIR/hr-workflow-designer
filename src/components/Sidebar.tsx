import type { NodeKind } from '../types/workflow';

interface PaletteItem {
  kind: NodeKind;
  icon: string;
  label: string;
  desc: string;
  color: string;
}

const PALETTE: PaletteItem[] = [
  { kind: 'start', icon: '▶', label: 'Start', desc: 'Workflow entry point', color: '#10b981' },
  { kind: 'task', icon: '☑', label: 'Task', desc: 'Human task / action', color: '#3b82f6' },
  { kind: 'approval', icon: '✓', label: 'Approval', desc: 'Manager/HR sign-off', color: '#f59e0b' },
  { kind: 'automated', icon: '⚡', label: 'Automated', desc: 'System-triggered action', color: '#8b5cf6' },
  { kind: 'end', icon: '⏹', label: 'End', desc: 'Workflow completion', color: '#ef4444' },
];

export function Sidebar() {
  const onDragStart = (e: React.DragEvent, kind: NodeKind) => {
    e.dataTransfer.setData('application/nodeKind', kind);
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <aside style={{
      width: 220,
      background: '#0f0f1a',
      borderRight: '1px solid rgba(255,255,255,0.06)',
      display: 'flex',
      flexDirection: 'column',
      padding: '20px 12px',
      gap: 8,
      flexShrink: 0,
    }}>
      <div style={{ marginBottom: 12 }}>
        <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.15em', color: '#475569', textTransform: 'uppercase', marginBottom: 4 }}>
          Node Palette
        </div>
        <div style={{ fontSize: 11, color: '#334155' }}>Drag onto canvas →</div>
      </div>

      {PALETTE.map((item) => (
        <div
          key={item.kind}
          draggable
          onDragStart={(e) => onDragStart(e, item.kind)}
          style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 12px', borderRadius: 8, cursor: 'grab',
            border: `1px solid rgba(255,255,255,0.06)`,
            background: 'linear-gradient(135deg, #1a1a2e 0%, #16162a 100%)',
            transition: 'all 0.15s ease',
            userSelect: 'none',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLDivElement).style.border = `1px solid ${item.color}55`;
            (e.currentTarget as HTMLDivElement).style.boxShadow = `0 0 12px ${item.color}22`;
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLDivElement).style.border = '1px solid rgba(255,255,255,0.06)';
            (e.currentTarget as HTMLDivElement).style.boxShadow = 'none';
          }}
        >
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: `${item.color}22`,
            border: `1px solid ${item.color}44`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 14, flexShrink: 0,
          }}>
            {item.icon}
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#e2e8f0' }}>{item.label}</div>
            <div style={{ fontSize: 10, color: '#475569' }}>{item.desc}</div>
          </div>
        </div>
      ))}

      <div style={{ marginTop: 'auto', padding: '12px 0', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ fontSize: 10, color: '#334155', lineHeight: 1.5 }}>
          <strong style={{ color: '#475569' }}>Tips:</strong><br />
          • Drag nodes to canvas<br />
          • Click to configure<br />
          • Connect via handles<br />
          • Delete key or × to remove
        </div>
      </div>
    </aside>
  );
}
