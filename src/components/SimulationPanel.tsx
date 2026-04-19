import { useState } from 'react';
import { useWorkflowStore } from '../store/workflowStore';
import { useSimulate } from '../hooks/useSimulate';
import type { SimulateRequest } from '../types/workflow';
import { serializeWorkflow } from '../utils/serialize';

interface Props {
  onClose: () => void;
}

export function SimulationPanel({ onClose }: Props) {
  const { nodes, edges, runValidation } = useWorkflowStore();
  const { result, loading, error, simulate, reset } = useSimulate();
  const [validationRan, setValidationRan] = useState(false);
  const validationErrors = useWorkflowStore((s) => s.validationErrors);

  const handleSimulate = async () => {
    const errs = runValidation();
    setValidationRan(true);
    if (errs.some((e) => e.severity === 'error')) return;

    const wf = serializeWorkflow(nodes, edges);
    const req: SimulateRequest = { nodes: wf.nodes, edges: wf.edges };
    await simulate(req);
  };

  const handleExport = () => {
    const wf = serializeWorkflow(nodes, edges);
    const blob = new Blob([JSON.stringify(wf, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'workflow.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{
        width: 560, maxHeight: '80vh', borderRadius: 16,
        background: '#0f0f1a', border: '1px solid rgba(255,255,255,0.1)',
        boxShadow: '0 24px 64px rgba(0,0,0,0.6)', display: 'flex', flexDirection: 'column', overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{
          padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)',
          display: 'flex', alignItems: 'center', gap: 12,
          background: 'linear-gradient(135deg, rgba(99,102,241,0.1) 0%, transparent 100%)',
        }}>
          <div style={{ fontSize: 20 }}>🧪</div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#e2e8f0' }}>Workflow Sandbox</div>
            <div style={{ fontSize: 11, color: '#475569' }}>
              {nodes.length} nodes · {edges.length} edges
            </div>
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
            <button onClick={handleExport} style={secondaryBtn}>⬇ Export JSON</button>
            <button onClick={onClose} style={{ ...secondaryBtn, color: '#666' }}>✕</button>
          </div>
        </div>

        {/* Body */}
        <div style={{ padding: '20px 24px', overflowY: 'auto', flex: 1 }}>
          {/* Validation */}
          {validationRan && validationErrors.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>
                Validation Issues
              </div>
              {validationErrors.map((err, i) => (
                <div key={i} style={{
                  padding: '8px 12px', borderRadius: 7, marginBottom: 6,
                  background: err.severity === 'error' ? 'rgba(239,68,68,0.1)' : 'rgba(245,158,11,0.1)',
                  border: `1px solid ${err.severity === 'error' ? 'rgba(239,68,68,0.2)' : 'rgba(245,158,11,0.2)'}`,
                  display: 'flex', alignItems: 'center', gap: 8, fontSize: 12,
                  color: err.severity === 'error' ? '#fca5a5' : '#fcd34d',
                }}>
                  {err.severity === 'error' ? '✕' : '⚠'} {err.message}
                </div>
              ))}
            </div>
          )}

          {/* Steps */}
          {result && (
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12 }}>
                Execution Log
              </div>
              <div style={{ position: 'relative' }}>
                {result.steps.map((step, i) => (
                  <div key={step.nodeId} style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <div style={{
                        width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                        background: step.status === 'success' ? 'rgba(16,185,129,0.2)' : step.status === 'warning' ? 'rgba(245,158,11,0.2)' : 'rgba(239,68,68,0.2)',
                        border: `2px solid ${step.status === 'success' ? '#10b981' : step.status === 'warning' ? '#f59e0b' : '#ef4444'}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12,
                        color: step.status === 'success' ? '#10b981' : step.status === 'warning' ? '#f59e0b' : '#ef4444',
                      }}>
                        {step.status === 'success' ? '✓' : step.status === 'warning' ? '~' : '✕'}
                      </div>
                      {i < result.steps.length - 1 && (
                        <div style={{ width: 2, flex: 1, minHeight: 12, background: 'rgba(255,255,255,0.08)', marginTop: 4 }} />
                      )}
                    </div>
                    <div style={{ paddingBottom: 4 }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: '#e2e8f0', marginBottom: 2 }}>
                        {step.nodeTitle}
                      </div>
                      <div style={{ fontSize: 11, color: '#64748b', lineHeight: 1.5 }}>{step.message}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{
                padding: '10px 14px', borderRadius: 8, marginTop: 8,
                background: result.success ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)',
                border: `1px solid ${result.success ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)'}`,
                fontSize: 12, color: result.success ? '#6ee7b7' : '#fca5a5',
              }}>
                {result.success ? '✓' : '✕'} {result.summary}
              </div>
            </div>
          )}

          {!result && !validationRan && (
            <div style={{ textAlign: 'center', color: '#334155', fontSize: 13, padding: '20px 0' }}>
              Click <strong style={{ color: '#6366f1' }}>Run Simulation</strong> to test your workflow
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ padding: '16px 24px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', gap: 10 }}>
          {result && (
            <button onClick={() => { reset(); setValidationRan(false); }} style={secondaryBtn}>
              Reset
            </button>
          )}
          <button
            onClick={handleSimulate}
            disabled={loading}
            style={{
              ...primaryBtn,
              marginLeft: 'auto',
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? '⏳ Simulating…' : '▶ Run Simulation'}
          </button>
        </div>
      </div>
    </div>
  );
}

const primaryBtn: React.CSSProperties = {
  background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
  border: 'none', color: '#fff', cursor: 'pointer',
  borderRadius: 8, padding: '9px 18px', fontSize: 13, fontWeight: 600,
};

const secondaryBtn: React.CSSProperties = {
  background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
  color: '#94a3b8', cursor: 'pointer', borderRadius: 8, padding: '7px 14px', fontSize: 12,
};
