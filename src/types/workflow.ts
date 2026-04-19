// ─── Base ────────────────────────────────────────────────────────────────────

export type NodeKind = 'start' | 'task' | 'approval' | 'automated' | 'end';

export interface KVPair {
  key: string;
  value: string;
}

// ─── Per-node data shapes ────────────────────────────────────────────────────

export interface StartNodeData {
  kind: 'start';
  title: string;
  metadata: KVPair[];
}

export interface TaskNodeData {
  kind: 'task';
  title: string;
  description: string;
  assignee: string;
  dueDate: string;
  customFields: KVPair[];
}

export interface ApprovalNodeData {
  kind: 'approval';
  title: string;
  approverRole: string;
  autoApproveThreshold: number;
}

export interface AutomatedNodeData {
  kind: 'automated';
  title: string;
  actionId: string;
  actionParams: Record<string, string>;
}

export interface EndNodeData {
  kind: 'end';
  endMessage: string;
  summaryFlag: boolean;
}

export type WorkflowNodeData =
  | StartNodeData
  | TaskNodeData
  | ApprovalNodeData
  | AutomatedNodeData
  | EndNodeData;

// ─── API types ───────────────────────────────────────────────────────────────

export interface AutomationAction {
  id: string;
  label: string;
  params: string[];
}

export interface SimulateRequest {
  nodes: SerializedNode[];
  edges: SerializedEdge[];
}

export interface SimulateStep {
  nodeId: string;
  nodeTitle: string;
  status: 'success' | 'warning' | 'error';
  message: string;
  timestamp: string;
}

export interface SimulateResponse {
  success: boolean;
  steps: SimulateStep[];
  summary: string;
}

// ─── Serialization ───────────────────────────────────────────────────────────

export interface SerializedNode {
  id: string;
  kind: NodeKind;
  position: { x: number; y: number };
  data: WorkflowNodeData;
}

export interface SerializedEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string | null;
  targetHandle?: string | null;
}

export interface SerializedWorkflow {
  version: '1.0';
  exportedAt: string;
  nodes: SerializedNode[];
  edges: SerializedEdge[];
}

// ─── Validation ──────────────────────────────────────────────────────────────

export interface ValidationError {
  nodeId?: string;
  message: string;
  severity: 'error' | 'warning';
}
