import React from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import type { WorkflowNodeData } from '../types/workflow';
import { useWorkflowStore } from '../store/workflowStore';

interface BaseNodeProps extends NodeProps<WorkflowNodeData> {
  icon: string;
  label: string;
  accentColor: string;
  showTarget?: boolean;
  showSource?: boolean;
  children?: React.ReactNode;
}

export function BaseNode({
  id,
  data,
  selected,
  icon,
  label,
  accentColor,
  showTarget = true,
  showSource = true,
  children,
}: BaseNodeProps) {
  const { selectNode, deleteNode } = useWorkflowStore();

  const title = (data as { title?: string }).title;

  return (
    <div
      onClick={() => selectNode(id)}
      style={{
        border: `2px solid ${selected ? accentColor : 'rgba(255,255,255,0.1)'}`,
        boxShadow: selected ? `0 0 0 3px ${accentColor}33, 0 8px 32px rgba(0,0,0,0.4)` : '0 4px 16px rgba(0,0,0,0.3)',
        background: 'linear-gradient(135deg, #1e1e2e 0%, #16162a 100%)',
        borderRadius: 12,
        minWidth: 180,
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Accent bar */}
      <div style={{ height: 3, background: accentColor, borderRadius: '10px 10px 0 0' }} />

      <div style={{ padding: '10px 14px 12px' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <span style={{ fontSize: 16 }}>{icon}</span>
          <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', color: accentColor, textTransform: 'uppercase', fontFamily: 'monospace' }}>
            {label}
          </span>
          <button
            onClick={(e) => { e.stopPropagation(); deleteNode(id); }}
            style={{
              marginLeft: 'auto', background: 'none', border: 'none', color: '#666',
              cursor: 'pointer', fontSize: 14, lineHeight: 1, padding: '2px 4px', borderRadius: 4,
            }}
            title="Delete node"
          >
            ×
          </button>
        </div>

        {/* Title */}
        <div style={{ fontSize: 13, fontWeight: 600, color: '#e2e8f0', marginBottom: 6, lineClamp: 2 }}>
          {title || <span style={{ color: '#555' }}>Untitled</span>}
        </div>

        {children}
      </div>

      {showTarget && (
        <Handle
          type="target"
          position={Position.Top}
          style={{ background: accentColor, border: '2px solid #1e1e2e', width: 10, height: 10 }}
        />
      )}
      {showSource && (
        <Handle
          type="source"
          position={Position.Bottom}
          style={{ background: accentColor, border: '2px solid #1e1e2e', width: 10, height: 10 }}
        />
      )}
    </div>
  );
}
