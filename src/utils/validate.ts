import type { Edge } from 'reactflow';
import type { RFNode } from '../store/workflowStore';
import type { ValidationError } from '../types/workflow';

export function validateWorkflow(nodes: RFNode[], edges: Edge[]): ValidationError[] {
  const errors: ValidationError[] = [];

  // 1. Must have exactly one Start node
  const startNodes = nodes.filter((n) => n.data.kind === 'start');
  if (startNodes.length === 0) {
    errors.push({ message: 'Workflow must have a Start node.', severity: 'error' });
  } else if (startNodes.length > 1) {
    errors.push({ message: 'Workflow can only have one Start node.', severity: 'error' });
  }

  // 2. Must have at least one End node
  const endNodes = nodes.filter((n) => n.data.kind === 'end');
  if (endNodes.length === 0) {
    errors.push({ message: 'Workflow must have at least one End node.', severity: 'warning' });
  }

  // 3. Disconnected nodes (no incoming or outgoing edges, unless start/end)
  const connectedIds = new Set<string>();
  edges.forEach((e) => { connectedIds.add(e.source); connectedIds.add(e.target); });

  nodes.forEach((n) => {
    if (!connectedIds.has(n.id) && nodes.length > 1) {
      errors.push({
        nodeId: n.id,
        message: `Node "${(n.data as { title?: string }).title ?? n.id}" is disconnected.`,
        severity: 'warning',
      });
    }
  });

  // 4. Cycle detection (DFS)
  const adjList = new Map<string, string[]>();
  nodes.forEach((n) => adjList.set(n.id, []));
  edges.forEach((e) => adjList.get(e.source)?.push(e.target));

  const WHITE = 0, GRAY = 1, BLACK = 2;
  const color = new Map(nodes.map((n) => [n.id, WHITE]));
  let hasCycle = false;

  function dfs(id: string) {
    if (hasCycle) return;
    color.set(id, GRAY);
    for (const neighbor of adjList.get(id) ?? []) {
      if (color.get(neighbor) === GRAY) { hasCycle = true; return; }
      if (color.get(neighbor) === WHITE) dfs(neighbor);
    }
    color.set(id, BLACK);
  }

  nodes.forEach((n) => { if (color.get(n.id) === WHITE) dfs(n.id); });
  if (hasCycle) {
    errors.push({ message: 'Workflow contains a cycle. Loops are not supported.', severity: 'error' });
  }

  return errors;
}
