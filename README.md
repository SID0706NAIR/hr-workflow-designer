# HR Workflow Designer

A production-grade prototype built for the **Tredence Studio AI Agents Engineering Internship** case study.
Implements a visual drag-and-drop HR workflow designer using **React 18 + TypeScript + React Flow + Zustand**.

---

## Quick Start

```bash
npm install
npm run dev
# → http://localhost:5173
```

**Build for production:**
```bash
npm run build
npm run preview
```

**Requirements:** Node.js 18+

---

## Feature Checklist

| Feature | Status |
|---|---|
| Drag-and-drop canvas (5 node types) | ✅ |
| Connect nodes with animated edges | ✅ |
| Delete nodes / edges (click × or Delete key) | ✅ |
| Click-to-select + contextual config panel | ✅ |
| Start node form (title + KV metadata) | ✅ |
| Task node form (title, description, assignee, due date, custom fields) | ✅ |
| Approval node form (title, approver role dropdown, auto-approve threshold) | ✅ |
| Automated node form (dynamic params driven by `GET /automations`) | ✅ |
| End node form (end message + summary flag toggle) | ✅ |
| Mock `GET /automations` API | ✅ |
| Mock `POST /simulate` API (BFS topological execution) | ✅ |
| Workflow validation (no start, cycles, disconnected nodes) | ✅ |
| Simulation sandbox with step-by-step execution log | ✅ |
| Export workflow as JSON | ✅ |
| Import workflow from JSON | ✅ |
| MiniMap + pan/zoom controls | ✅ |

---

## Project Architecture

```
src/
├── api/
│   └── workflowApi.ts       # Mock API layer (GET /automations, POST /simulate)
├── components/
│   ├── forms/
│   │   ├── FormFields.tsx   # Reusable primitives: TextInput, Toggle, NumberInput…
│   │   ├── KVEditor.tsx     # Dynamic key-value pair editor
│   │   └── NodeForms.tsx    # Per-node config forms (Start/Task/Approval/Automated/End)
│   ├── ConfigPanel.tsx      # Right panel — contextually renders the right form
│   ├── Sidebar.tsx          # Left panel — draggable node palette
│   ├── SimulationPanel.tsx  # Modal sandbox: validate → simulate → show step log
│   ├── Toolbar.tsx          # Top bar with validate/import/export/reset/run actions
│   └── WorkflowCanvas.tsx   # React Flow canvas wiring (drag-drop, connect, delete)
├── hooks/
│   ├── useAutomations.ts    # Fetches GET /automations on mount
│   └── useSimulate.ts       # Manages POST /simulate lifecycle (loading/result/error)
├── nodes/
│   ├── BaseNode.tsx         # Base visual card all nodes inherit
│   └── index.tsx            # 5 typed node components + nodeTypes registry
├── store/
│   └── workflowStore.ts     # Zustand store — single source of truth for graph state
├── types/
│   └── workflow.ts          # Full TypeScript type system for all node shapes
└── utils/
    ├── serialize.ts         # Graph → SerializedWorkflow JSON
    └── validate.ts          # Validation engine (start check, cycle detection, connectivity)
```

---

## Design Decisions

### Why Zustand over React Context?

React Context re-renders the entire tree on every state update. Since React Flow callbacks fire on every node drag event (potentially 60× per second), using Context would cause serious performance issues. Zustand's selector-based subscriptions ensure only components that consume the relevant slice re-render.

### Graph Serialization Format

```json
{
  "version": "1.0",
  "exportedAt": "2025-01-01T00:00:00.000Z",
  "nodes": [
    {
      "id": "node_1234_1",
      "kind": "start",
      "position": { "x": 100, "y": 100 },
      "data": { "kind": "start", "title": "Onboarding", "metadata": [] }
    }
  ],
  "edges": [
    { "id": "reactflow__edge-...", "source": "node_1234_1", "target": "node_1234_2" }
  ]
}
```

**Why this format?**

- `kind` is stored at both the top-level node and inside `data`. The top-level `kind` maps directly to React Flow's `node.type` for rendering; the inner `data.kind` is used for type-narrowing in TypeScript discriminated unions and in the Python/FastAPI backend without needing to pass `type` through a separate field.
- Each node's `data` shape is a strict TypeScript discriminated union (`WorkflowNodeData`). Adding a new node type requires only: (1) a new interface in `types/workflow.ts`, (2) a new union member, (3) a new visual component in `nodes/index.tsx`, and (4) a new form in `components/forms/NodeForms.tsx`. No other files change.
- The format is backend-ready. A FastAPI endpoint can receive this JSON, validate it with Pydantic (matching the same discriminated union pattern in Python), and execute it against a real workflow engine.

### Simulation Engine

The sandbox uses **BFS from the Start node** to produce a topologically ordered execution trace. This mirrors how a real workflow engine would process nodes — it naturally handles fan-out (one node connecting to multiple next steps) and produces a deterministic step order.

---

## Scalability Roadmap

### Adding a New Node Type (e.g. "Webhook")

1. Add `WebhookNodeData` interface to `src/types/workflow.ts`
2. Add `'webhook'` to the `NodeKind` union and `defaultData()` in `workflowStore.ts`
3. Create `WebhookNode` component in `src/nodes/index.tsx` and add to `nodeTypes`
4. Create `WebhookForm` in `src/components/forms/NodeForms.tsx`
5. Add a palette entry in `src/components/Sidebar.tsx`

**Total: ~5 isolated changes, zero modifications to existing logic.**

### Real Backend Integration

Replace the two functions in `src/api/workflowApi.ts` with real `fetch()` calls:

```typescript
// Before (mock)
export async function getAutomations(): Promise<AutomationAction[]> {
  await delay(300);
  return MOCK_AUTOMATIONS;
}

// After (real)
export async function getAutomations(): Promise<AutomationAction[]> {
  const res = await fetch('/api/automations', { headers: { Authorization: `Bearer ${token}` } });
  return res.json();
}
```

The rest of the app is unaware of this change.

### Real-Time Collaboration

The Zustand store can be lifted to a CRDT or Yjs document with minimal effort. React Flow's `onNodesChange` / `onEdgesChange` callbacks emit granular diffs (move, add, remove) that map directly to Yjs operations.

### Complex Branching

Conditional edges (e.g. "if approved → step A, else → step B") would be modelled as:
- A `condition` field on `ApprovalNodeData`
- Multiple source handles on the Approval node (`approved`, `rejected`)
- Edge labels storing the branch condition

React Flow's `sourceHandle` / `targetHandle` fields already support this; the serialization format passes them through unchanged.

---

## What I Would Add With More Time

- **Undo/Redo** — Zustand's middleware makes this straightforward (store a history stack of state snapshots)
- **Node templates** — Pre-built workflow starters (Onboarding, Leave Approval, etc.)
- **Validation error badges on nodes** — Highlight disconnected or misconfigured nodes directly on the canvas
- **Auto-layout** — Dagre or ELK.js for automatic graph layout
- **Conditional edge UI** — Visual branching with labelled edges
- **Optimistic local persistence** — `localStorage` or IndexedDB sync so workflows survive page refresh
- **Unit tests** — Jest + RTL for form components; separate test suite for `validate.ts` graph algorithms

---

## Tech Stack

| Layer | Choice | Reason |
|---|---|---|
| Build | Vite | Fast HMR, minimal config |
| UI Framework | React 18 | Concurrent features, ecosystem |
| Language | TypeScript (strict) | Discriminated unions make node types safe by construction |
| Graph | React Flow 11 | Best-in-class node editor, handles pan/zoom/connect/drag natively |
| State | Zustand | Minimal boilerplate, selector-based subscriptions, no Provider needed |
| Styling | Inline styles | Zero config, portable, avoids CSS specificity issues in a demo |
| Fonts | DM Sans (Google Fonts) | Clean, modern, reads well at small sizes |
