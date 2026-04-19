import { create } from 'zustand';
import {
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  type Node,
  type Edge,
  type OnNodesChange,
  type OnEdgesChange,
  type OnConnect,
  type Connection,
} from 'reactflow';
import type { WorkflowNodeData, NodeKind, ValidationError, SerializedWorkflow } from '../types/workflow';
import { validateWorkflow } from '../utils/validate';
import { serializeWorkflow } from '../utils/serialize';

export type RFNode = Node<WorkflowNodeData>;

interface WorkflowStore {
  nodes: RFNode[];
  edges: Edge[];
  selectedNodeId: string | null;
  validationErrors: ValidationError[];

  // RF callbacks
  onNodesChange: OnNodesChange;
  onEdgesChange: OnEdgesChange;
  onConnect: OnConnect;

  // Actions
  addNode: (kind: NodeKind, position: { x: number; y: number }) => void;
  updateNodeData: (id: string, data: Partial<WorkflowNodeData>) => void;
  deleteNode: (id: string) => void;
  deleteEdge: (id: string) => void;
  selectNode: (id: string | null) => void;
  runValidation: () => ValidationError[];
  exportWorkflow: () => SerializedWorkflow;
  importWorkflow: (wf: SerializedWorkflow) => void;
  reset: () => void;
}

let nodeCounter = 1;
const uid = () => `node_${Date.now()}_${nodeCounter++}`;

function defaultData(kind: NodeKind): WorkflowNodeData {
  switch (kind) {
    case 'start':
      return { kind: 'start', title: 'Start', metadata: [] };
    case 'task':
      return { kind: 'task', title: 'New Task', description: '', assignee: '', dueDate: '', customFields: [] };
    case 'approval':
      return { kind: 'approval', title: 'Approval', approverRole: 'Manager', autoApproveThreshold: 3 };
    case 'automated':
      return { kind: 'automated', title: 'Automated Step', actionId: '', actionParams: {} };
    case 'end':
      return { kind: 'end', endMessage: 'Workflow complete', summaryFlag: false };
  }
}

export const useWorkflowStore = create<WorkflowStore>((set, get) => ({
  nodes: [],
  edges: [],
  selectedNodeId: null,
  validationErrors: [],

  onNodesChange: (changes) =>
    set((s) => ({ nodes: applyNodeChanges(changes, s.nodes) as RFNode[] })),

  onEdgesChange: (changes) =>
    set((s) => ({ edges: applyEdgeChanges(changes, s.edges) })),

  onConnect: (connection: Connection) =>
    set((s) => ({ edges: addEdge({ ...connection, animated: true, style: { stroke: '#6366f1', strokeWidth: 2 } }, s.edges) })),

  addNode: (kind, position) => {
    const id = uid();
    const newNode: RFNode = {
      id,
      type: kind,
      position,
      data: defaultData(kind),
    };
    set((s) => ({ nodes: [...s.nodes, newNode] }));
  },

  updateNodeData: (id, patch) =>
    set((s) => ({
      nodes: s.nodes.map((n) =>
        n.id === id ? { ...n, data: { ...n.data, ...patch } as WorkflowNodeData } : n
      ),
    })),

  deleteNode: (id) =>
    set((s) => ({
      nodes: s.nodes.filter((n) => n.id !== id),
      edges: s.edges.filter((e) => e.source !== id && e.target !== id),
      selectedNodeId: s.selectedNodeId === id ? null : s.selectedNodeId,
    })),

  deleteEdge: (id) =>
    set((s) => ({ edges: s.edges.filter((e) => e.id !== id) })),

  selectNode: (id) => set({ selectedNodeId: id }),

  runValidation: () => {
    const { nodes, edges } = get();
    const errors = validateWorkflow(nodes, edges);
    set({ validationErrors: errors });
    return errors;
  },

  exportWorkflow: () => {
    const { nodes, edges } = get();
    return serializeWorkflow(nodes, edges);
  },

  importWorkflow: (wf) => {
    const nodes: RFNode[] = wf.nodes.map((n) => ({
      id: n.id,
      type: n.kind,
      position: n.position,
      data: n.data,
    }));
    const edges: Edge[] = wf.edges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      animated: true,
      style: { stroke: '#6366f1', strokeWidth: 2 },
    }));
    set({ nodes, edges, selectedNodeId: null, validationErrors: [] });
  },

  reset: () => set({ nodes: [], edges: [], selectedNodeId: null, validationErrors: [] }),
}));
