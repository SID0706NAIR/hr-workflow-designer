import type { NodeProps } from 'reactflow';
import type {
  StartNodeData,
  TaskNodeData,
  ApprovalNodeData,
  AutomatedNodeData,
  EndNodeData,
} from '../types/workflow';
import { BaseNode } from './BaseNode';

const Chip = ({ children }: { children: React.ReactNode }) => (
  <span style={{
    fontSize: 10, padding: '2px 6px', borderRadius: 4,
    background: 'rgba(255,255,255,0.06)', color: '#94a3b8', fontFamily: 'monospace',
  }}>
    {children}
  </span>
);

export function StartNode(props: NodeProps<StartNodeData>) {
  return (
    <BaseNode {...props} icon="▶" label="Start" accentColor="#10b981" showTarget={false}>
      {props.data.metadata.length > 0 && (
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          {props.data.metadata.slice(0, 2).map((m, i) => (
            <Chip key={i}>{m.key}</Chip>
          ))}
        </div>
      )}
    </BaseNode>
  );
}

export function TaskNode(props: NodeProps<TaskNodeData>) {
  const { assignee, dueDate } = props.data;
  return (
    <BaseNode {...props} icon="☑" label="Task" accentColor="#3b82f6">
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {assignee && <Chip>👤 {assignee}</Chip>}
        {dueDate && <Chip>📅 {dueDate}</Chip>}
      </div>
    </BaseNode>
  );
}

export function ApprovalNode(props: NodeProps<ApprovalNodeData>) {
  const { approverRole, autoApproveThreshold } = props.data;
  return (
    <BaseNode {...props} icon="✓" label="Approval" accentColor="#f59e0b">
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {approverRole && <Chip>🔑 {approverRole}</Chip>}
        {autoApproveThreshold > 0 && <Chip>⏱ {autoApproveThreshold}d</Chip>}
      </div>
    </BaseNode>
  );
}

export function AutomatedNode(props: NodeProps<AutomatedNodeData>) {
  const { actionId } = props.data;
  return (
    <BaseNode {...props} icon="⚡" label="Automated" accentColor="#8b5cf6">
      {actionId && <Chip>⚙ {actionId}</Chip>}
    </BaseNode>
  );
}

export function EndNode(props: NodeProps<EndNodeData>) {
  return (
    <BaseNode {...props} icon="⏹" label="End" accentColor="#ef4444" showSource={false}>
      {props.data.endMessage && (
        <div style={{ fontSize: 11, color: '#94a3b8', fontStyle: 'italic' }}>
          {props.data.endMessage.slice(0, 40)}{props.data.endMessage.length > 40 ? '…' : ''}
        </div>
      )}
    </BaseNode>
  );
}

// Registry — the single place to register a new node type
export const nodeTypes = {
  start: StartNode,
  task: TaskNode,
  approval: ApprovalNode,
  automated: AutomatedNode,
  end: EndNode,
} as const;
