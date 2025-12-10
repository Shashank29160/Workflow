import { useCallback, useRef, useMemo, useEffect, useState } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  ReactFlowProvider,
  Node,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { NodeType, WorkflowNodeData, AutomatedAction, NodeRuntimeStatus } from '@/types/workflow';
import { useWorkflow } from '@/hooks/useWorkflow';
import { mockApi } from '@/lib/mockApi';
import { StartNode } from './nodes/StartNode';
import { TaskNode } from './nodes/TaskNode';
import { ApprovalNode } from './nodes/ApprovalNode';
import { AutomatedNode } from './nodes/AutomatedNode';
import { EndNode } from './nodes/EndNode';
import { NodePalette } from './NodePalette';
import { NodeConfigPanel } from './NodeConfigPanel';
import { SimulationPanel } from './SimulationPanel';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const nodeTypes = {
  start: StartNode,
  task: TaskNode,
  approval: ApprovalNode,
  automated: AutomatedNode,
  end: EndNode,
};

function WorkflowCanvasInner() {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [actions, setActions] = useState<AutomatedAction[]>([]);
  const [pageName, setPageName] = useState('Workflow Page 1');
  const [pageIndex, setPageIndex] = useState(1);
  const [simulationPanelKey, setSimulationPanelKey] = useState(1);
  const [simulationState, setSimulationState] = useState<{
    currentNodeId: string | null;
    completedIds: string[];
    failedIds: string[];
  }>({
    currentNodeId: null,
    completedIds: [],
    failedIds: [],
  });

  const {
    nodes,
    edges,
    selectedNode,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addNode,
    updateNodeData,
    deleteNode,
    selectNode,
    validateWorkflow,
    exportWorkflow,
    importWorkflow,
    clearWorkflow,
  } = useWorkflow();

  // Load automated actions
  useEffect(() => {
    mockApi.getAutomations().then(setActions);
  }, []);

  // Inject actions into automated nodes for display
  const nodesWithActions = useMemo(() => {
    return nodes.map((node) => {
      if ((node.data as WorkflowNodeData).type === 'automated') {
        return {
          ...node,
          data: { ...node.data, actions },
        };
      }
      return node;
    });
  }, [nodes, actions]);

  const nodesWithStatus = useMemo(() => {
    return nodesWithActions.map((node) => {
      const status: NodeRuntimeStatus =
        simulationState.failedIds.includes(node.id)
          ? 'failed'
          : simulationState.currentNodeId === node.id
          ? 'running'
          : simulationState.completedIds.includes(node.id)
          ? 'completed'
          : 'idle';

      return {
        ...node,
        data: { ...(node.data as WorkflowNodeData), actions, status },
      };
    });
  }, [actions, nodesWithActions, simulationState.completedIds, simulationState.currentNodeId, simulationState.failedIds]);

  const onDragStart = useCallback(
    (event: React.DragEvent, nodeType: NodeType) => {
      event.dataTransfer.setData('application/reactflow', nodeType);
      event.dataTransfer.effectAllowed = 'move';
    },
    []
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow') as NodeType;
      if (!type || !reactFlowWrapper.current) return;

      const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();
      const position = {
        x: event.clientX - reactFlowBounds.left - 100,
        y: event.clientY - reactFlowBounds.top - 40,
      };

      addNode(type, position);
    },
    [addNode]
  );

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      selectNode(node.id);
    },
    [selectNode]
  );

  const onPaneClick = useCallback(() => {
    selectNode(null);
  }, [selectNode]);

  const resetSimulationState = useCallback(() => {
    setSimulationState({
      currentNodeId: null,
      completedIds: [],
      failedIds: [],
    });
  }, []);

  const handleStepChange = useCallback(
    (stepId: string, status: NodeRuntimeStatus) => {
      setSimulationState((prev) => {
        const completedIds = new Set(prev.completedIds);
        const failedIds = new Set(prev.failedIds);
        let currentNodeId = prev.currentNodeId;

        if (status === 'running') {
          currentNodeId = stepId;
        } else if (status === 'completed') {
          completedIds.add(stepId);
          if (currentNodeId === stepId) currentNodeId = null;
        } else if (status === 'failed') {
          failedIds.add(stepId);
          if (currentNodeId === stepId) currentNodeId = null;
        }

        return {
          currentNodeId,
          completedIds: Array.from(completedIds),
          failedIds: Array.from(failedIds),
        };
      });
    },
    []
  );

  const handleNewPage = useCallback(() => {
    clearWorkflow();
    resetSimulationState();
    setSimulationPanelKey((key) => key + 1);
    setPageIndex((idx) => {
      const next = idx + 1;
      setPageName(`Workflow Page ${next}`);
      return next;
    });
  }, [clearWorkflow, resetSimulationState]);

  return (
    <div className="flex h-screen bg-background">
      {/* Left Sidebar - Node Palette */}
      <div className="w-64 bg-sidebar border-r border-sidebar-border flex flex-col">
        <div className="p-4 border-b border-sidebar-border space-y-3">
          <div>
            <h1 className="text-lg font-bold text-foreground">Workflow Studio</h1>
            <p className="text-xs text-muted-foreground">Event-driven designer</p>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] font-semibold uppercase text-muted-foreground tracking-wide">
              Page Name
            </p>
            <div className="flex items-center gap-2">
              <Input
                value={pageName}
                onChange={(e) => setPageName(e.target.value)}
                className="text-sm"
              />
              <Button size="sm" variant="outline" onClick={handleNewPage}>
                New
              </Button>
            </div>
          </div>
        </div>
        <ScrollArea className="flex-1">
          <div className="p-4">
            <NodePalette onDragStart={onDragStart} />
          </div>
          <Separator />
          <SimulationPanel
            key={simulationPanelKey}
            nodes={nodes}
            edges={edges}
            validation={validateWorkflow}
            onExport={exportWorkflow}
            onImport={importWorkflow}
            onClear={clearWorkflow}
            onStepChange={handleStepChange}
            onSimulationReset={resetSimulationState}
            onCreatePage={handleNewPage}
          />
        </ScrollArea>
      </div>

      {/* Main Canvas */}
      <div className="flex-1 flex flex-col">
        <div
          ref={reactFlowWrapper}
          className="flex-1"
          onDragOver={onDragOver}
          onDrop={onDrop}
        >
          <ReactFlow
            nodes={nodesWithStatus as any}
            edges={edges}
            onNodesChange={onNodesChange as any}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            nodeTypes={nodeTypes as any}
            fitView
            snapToGrid
            snapGrid={[16, 16]}
            defaultEdgeOptions={{
              animated: true,
              style: { strokeWidth: 2 },
            }}
          >
            <Background
              variant={BackgroundVariant.Dots}
              gap={16}
              size={1}
              color="hsl(var(--muted-foreground) / 0.2)"
            />
            <Controls />
            <MiniMap
              nodeColor={(node) => {
                const data = node.data as WorkflowNodeData;
                switch (data.type) {
                  case 'start':
                    return 'hsl(var(--node-start))';
                  case 'task':
                    return 'hsl(var(--node-task))';
                  case 'approval':
                    return 'hsl(var(--node-approval))';
                  case 'automated':
                    return 'hsl(var(--node-automated))';
                  case 'end':
                    return 'hsl(var(--node-end))';
                  default:
                    return 'hsl(var(--muted))';
                }
              }}
              maskColor="hsl(var(--background) / 0.8)"
            />
          </ReactFlow>
        </div>
      </div>

      {/* Right Panel - Node Configuration */}
      {selectedNode && (
        <NodeConfigPanel
          node={selectedNode}
          onClose={() => selectNode(null)}
          onUpdate={(data) => updateNodeData(selectedNode.id, data)}
          onDelete={() => deleteNode(selectedNode.id)}
        />
      )}
    </div>
  );
}

export function WorkflowCanvas() {
  return (
    <ReactFlowProvider>
      <WorkflowCanvasInner />
    </ReactFlowProvider>
  );
}
