import { useCallback } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  type ReactFlowInstance,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { useWorkflowStore } from '../store/workflowStore';
import { nodeTypes } from '../nodes';
import type { NodeKind } from '../types/workflow';

let rfInstance: ReactFlowInstance | null = null;

export function WorkflowCanvas() {
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addNode,
    selectNode,
    deleteEdge,
  } = useWorkflowStore();

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const kind = e.dataTransfer.getData('application/nodeKind') as NodeKind;
    if (!kind || !rfInstance) return;

    const bounds = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
    const position = rfInstance.project({
      x: e.clientX - bounds.left,
      y: e.clientY - bounds.top,
    });
    addNode(kind, position);
  }, [addNode]);

  const onInit = useCallback((instance: ReactFlowInstance) => {
    rfInstance = instance;
  }, []);

  return (
    <div style={{ flex: 1, position: 'relative', background: '#0d0d1a' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onInit={onInit}
        onDrop={onDrop}
        onDragOver={onDragOver}
        nodeTypes={nodeTypes}
        onPaneClick={() => selectNode(null)}
        onEdgeClick={(_, edge) => deleteEdge(edge.id)}
        fitView
        deleteKeyCode="Delete"
        style={{ background: 'transparent' }}
        defaultEdgeOptions={{
          animated: true,
          style: { stroke: '#6366f1', strokeWidth: 2 },
        }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={24}
          size={1}
          color="rgba(255,255,255,0.06)"
        />
        <Controls
          style={{
            background: '#1e1e2e',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 10,
          }}
        />
        <MiniMap
          style={{
            background: '#0f0f1a',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 10,
          }}
          nodeColor={(node) => {
            const colors: Record<string, string> = {
              start: '#10b981', task: '#3b82f6', approval: '#f59e0b',
              automated: '#8b5cf6', end: '#ef4444',
            };
            return colors[node.type ?? 'task'] ?? '#6366f1';
          }}
          maskColor="rgba(0,0,0,0.4)"
        />

        {/* Empty state */}
        {nodes.length === 0 && (
          <div style={{
            position: 'absolute', inset: 0, display: 'flex',
            flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            pointerEvents: 'none', gap: 12,
          }}>
            <div style={{ fontSize: 48, opacity: 0.15 }}>⬡</div>
            <div style={{ fontSize: 14, color: '#334155', fontWeight: 500 }}>
              Drag nodes from the left panel to get started
            </div>
            <div style={{ fontSize: 12, color: '#1e293b' }}>
              Start with a <strong style={{ color: '#10b981' }}>Start</strong> node →
              add Tasks → end with an <strong style={{ color: '#ef4444' }}>End</strong> node
            </div>
          </div>
        )}
      </ReactFlow>
    </div>
  );
}
