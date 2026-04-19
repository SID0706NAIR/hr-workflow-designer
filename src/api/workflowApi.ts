import type {
  AutomationAction,
  AutomatedNodeData,
  SimulateRequest,
  SimulateResponse,
  SimulateStep,
  SerializedNode,
} from '../types/workflow';

// ─── Simulated network delay ─────────────────────────────────────────────────
const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ─── Mock data ───────────────────────────────────────────────────────────────
const MOCK_AUTOMATIONS: AutomationAction[] = [
  { id: 'send_email', label: 'Send Email', params: ['to', 'subject'] },
  { id: 'generate_doc', label: 'Generate Document', params: ['template', 'recipient'] },
  { id: 'send_slack', label: 'Send Slack Message', params: ['channel', 'message'] },
  { id: 'create_ticket', label: 'Create JIRA Ticket', params: ['project', 'summary'] },
  { id: 'update_hris', label: 'Update HRIS Record', params: ['employeeId', 'field', 'value'] },
];

// ─── Endpoints ───────────────────────────────────────────────────────────────

export async function getAutomations(): Promise<AutomationAction[]> {
  await delay(300);
  return MOCK_AUTOMATIONS;
}

function buildStepMessage(node: SerializedNode): SimulateStep {
  const ts = new Date().toISOString();
  switch (node.data.kind) {
    case 'start':
      return {
        nodeId: node.id,
        nodeTitle: node.data.title || 'Start',
        status: 'success',
        message: `Workflow initiated: "${node.data.title}"`,
        timestamp: ts,
      };
    case 'task':
      return {
        nodeId: node.id,
        nodeTitle: node.data.title || 'Task',
        status: 'success',
        message: `Task assigned to "${node.data.assignee || 'Unassigned'}" — due ${node.data.dueDate || 'TBD'}.`,
        timestamp: ts,
      };
    case 'approval':
      return {
        nodeId: node.id,
        nodeTitle: node.data.title || 'Approval',
        status: 'warning',
        message: `Approval pending from "${node.data.approverRole || 'Approver'}". Auto-approve threshold: ${node.data.autoApproveThreshold ?? 0} day(s).`,
        timestamp: ts,
      };
    case 'automated': {
      const data = node.data as AutomatedNodeData;
      const action = MOCK_AUTOMATIONS.find((a) => a.id === data.actionId);
      return {
        nodeId: node.id,
        nodeTitle: data.title || 'Automated Step',
        status: 'success',
        message: `Executing: ${action?.label ?? 'Unknown action'} with params: ${JSON.stringify(data.actionParams)}.`,
        timestamp: ts,
      };
    }
    case 'end':
      return {
        nodeId: node.id,
        nodeTitle: 'End',
        status: 'success',
        message: node.data.endMessage || 'Workflow completed.',
        timestamp: ts,
      };
  }
}

export async function postSimulate(req: SimulateRequest): Promise<SimulateResponse> {
  await delay(600);

  // Topological sort (BFS from start node)
  const startNode = req.nodes.find((n) => n.data.kind === 'start');
  if (!startNode) {
    return {
      success: false,
      steps: [],
      summary: 'Simulation failed: no Start node found.',
    };
  }

  const adjList = new Map<string, string[]>();
  req.nodes.forEach((n) => adjList.set(n.id, []));
  req.edges.forEach((e) => adjList.get(e.source)?.push(e.target));

  const visited = new Set<string>();
  const order: string[] = [];
  const queue = [startNode.id];

  while (queue.length) {
    const curr = queue.shift()!;
    if (visited.has(curr)) continue;
    visited.add(curr);
    order.push(curr);
    (adjList.get(curr) ?? []).forEach((next) => queue.push(next));
  }

  const nodeMap = new Map(req.nodes.map((n) => [n.id, n]));
  const steps: SimulateStep[] = order
    .map((id) => nodeMap.get(id))
    .filter(Boolean)
    .map((n) => buildStepMessage(n!));

  return {
    success: true,
    steps,
    summary: `Simulated ${steps.length} of ${req.nodes.length} nodes successfully.`,
  };
}
