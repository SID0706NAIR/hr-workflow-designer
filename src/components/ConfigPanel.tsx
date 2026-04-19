import { useWorkflowStore } from '../store/workflowStore';
import { StartForm, TaskForm, ApprovalForm, AutomatedForm, EndForm } from './forms/NodeForms';
import type { WorkflowNodeData } from '../types/workflow';

const PANEL_COLORS: Record<string, string> = {
  start: '#10b981', task: '#3b82f6', approval: '#f59e0b', automated: '#8b5cf6', end: '#ef4444',
};

const PANEL_ICONS: Record<string, string> = {
  start: '▶', task: '☑', approval: '✓', automated: '⚡', end: '⏹',
};

export function ConfigPanel() {
  const { nodes, selectedNodeId, updateNodeData, deleteNode } = useWorkflowStore();
  const selectedNode = nodes.find((n) => n.id === selectedNodeId);

  if (!selectedNode) {
    return (
      <aside style={panelStyle}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 12, color: '#334155' }}>
          <div style={{ fontSize: 32 }}>🖱</div>
          <div style={{ fontSize: 13, textAlign: 'center', lineHeight: 1.5 }}>
            Click a node on the canvas<br />to configure it
          </div>
        </div>
      </aside>
    );
  }

  const { data, type } = selectedNode;
  const color = PANEL_COLORS[type ?? 'task'];
  const icon = PANEL_ICONS[type ?? 'task'];
  const kind = data.kind;

  const handleChange = (patch: Partial<WorkflowNodeData>) =>
    updateNodeData(selectedNode.id, patch);

  return (
    <aside style={panelStyle}>
      {/* Header */}
      <div style={{
        padding: '16px 16px 12px', borderBottom: '1px solid rgba(255,255,255,0.06)',
        background: `linear-gradient(135deg, ${color}11 0%, transparent 100%)`,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            width: 28, height: 28, borderRadius: 7, background: `${color}22`,
            border: `1px solid ${color}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14,
          }}>
            {icon}
          </div>
          <div>
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.12em', color, textTransform: 'uppercase' }}>
              {kind} node
            </div>
            <div style={{ fontSize: 11, color: '#475569', fontFamily: 'monospace' }}>
              {selectedNode.id}
            </div>
          </div>
          <button
            onClick={() => deleteNode(selectedNode.id)}
            style={{ marginLeft: 'auto', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444', cursor: 'pointer', borderRadius: 6, padding: '4px 8px', fontSize: 11 }}
          >
            Delete
          </button>
        </div>
      </div>

      {/* Form */}
      <div style={{ padding: 16, overflowY: 'auto', flex: 1 }}>
        {kind === 'start' && <StartForm data={data as any} onChange={handleChange as any} />}
        {kind === 'task' && <TaskForm data={data as any} onChange={handleChange as any} />}
        {kind === 'approval' && <ApprovalForm data={data as any} onChange={handleChange as any} />}
        {kind === 'automated' && <AutomatedForm data={data as any} onChange={handleChange as any} />}
        {kind === 'end' && <EndForm data={data as any} onChange={handleChange as any} />}
      </div>
    </aside>
  );
}

const panelStyle: React.CSSProperties = {
  width: 280,
  background: '#0f0f1a',
  borderLeft: '1px solid rgba(255,255,255,0.06)',
  display: 'flex',
  flexDirection: 'column',
  flexShrink: 0,
  overflow: 'hidden',
};
