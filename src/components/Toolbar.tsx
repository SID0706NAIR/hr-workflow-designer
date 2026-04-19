import { useState } from 'react';
import { useWorkflowStore } from '../store/workflowStore';
import { SimulationPanel } from './SimulationPanel';

export function Toolbar() {
  const { nodes, edges, runValidation, validationErrors, importWorkflow, reset } = useWorkflowStore();
  const [showSim, setShowSim] = useState(false);

  const handleValidate = () => {
    const errs = runValidation();
    if (errs.length === 0) {
      alert('✓ Workflow is valid!');
    }
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const text = await file.text();
      try {
        const wf = JSON.parse(text);
        importWorkflow(wf);
      } catch {
        alert('Invalid workflow JSON');
      }
    };
    input.click();
  };

  const errorCount = validationErrors.filter((e) => e.severity === 'error').length;

  return (
    <>
      <div style={{
        height: 52, background: '#0a0a14', borderBottom: '1px solid rgba(255,255,255,0.06)',
        display: 'flex', alignItems: 'center', padding: '0 20px', gap: 16,
        flexShrink: 0,
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginRight: 16 }}>
          <div style={{
            width: 28, height: 28, borderRadius: 7,
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14,
          }}>
            ⚡
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0', lineHeight: 1 }}>HR Workflow</div>
            <div style={{ fontSize: 9, color: '#475569', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Designer</div>
          </div>
        </div>

        {/* Stats */}
        <div style={{ fontSize: 11, color: '#475569', padding: '4px 10px', background: 'rgba(255,255,255,0.03)', borderRadius: 6, border: '1px solid rgba(255,255,255,0.05)' }}>
          {nodes.length} nodes · {edges.length} edges
        </div>

        {errorCount > 0 && (
          <div style={{ fontSize: 11, color: '#fca5a5', padding: '4px 10px', background: 'rgba(239,68,68,0.1)', borderRadius: 6, border: '1px solid rgba(239,68,68,0.2)' }}>
            {errorCount} error{errorCount > 1 ? 's' : ''}
          </div>
        )}

        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          <ToolBtn icon="⬆" label="Import" onClick={handleImport} />
          <ToolBtn icon="✓" label="Validate" onClick={handleValidate} />
          <ToolBtn icon="🗑" label="Reset" onClick={() => { if (confirm('Clear canvas?')) reset(); }} variant="danger" />
          <button
            onClick={() => setShowSim(true)}
            style={{
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              border: 'none', color: '#fff', cursor: 'pointer',
              borderRadius: 7, padding: '6px 14px', fontSize: 12, fontWeight: 600,
              display: 'flex', alignItems: 'center', gap: 6,
            }}
          >
            ▶ Run Sandbox
          </button>
        </div>
      </div>

      {showSim && <SimulationPanel onClose={() => setShowSim(false)} />}
    </>
  );
}

interface ToolBtnProps {
  icon: string; label: string; onClick: () => void; variant?: 'default' | 'danger';
}

function ToolBtn({ icon, label, onClick, variant = 'default' }: ToolBtnProps) {
  return (
    <button
      onClick={onClick}
      style={{
        background: 'rgba(255,255,255,0.04)',
        border: `1px solid ${variant === 'danger' ? 'rgba(239,68,68,0.2)' : 'rgba(255,255,255,0.08)'}`,
        color: variant === 'danger' ? '#ef4444' : '#94a3b8',
        cursor: 'pointer', borderRadius: 7, padding: '5px 12px', fontSize: 12,
        display: 'flex', alignItems: 'center', gap: 5,
      }}
    >
      {icon} {label}
    </button>
  );
}
