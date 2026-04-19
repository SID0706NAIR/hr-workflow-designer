import type { Edge } from 'reactflow';
import type { RFNode } from '../store/workflowStore';
import type { SerializedWorkflow, NodeKind } from '../types/workflow';

export function serializeWorkflow(nodes: RFNode[], edges: Edge[]): SerializedWorkflow {
  return {
    version: '1.0',
    exportedAt: new Date().toISOString(),
    nodes: nodes.map((n) => ({
      id: n.id,
      kind: n.type as NodeKind,
      position: n.position,
      data: n.data,
    })),
    edges: edges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      sourceHandle: e.sourceHandle,
      targetHandle: e.targetHandle,
    })),
  };
}
