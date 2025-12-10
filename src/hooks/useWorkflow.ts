import { useCallback, useState, useMemo } from 'react';
import {
  Node,
  Edge,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  OnConnect,
} from '@xyflow/react';
import { v4 as uuidv4 } from 'uuid';
import { WorkflowNodeData, NodeType, ValidationError, WorkflowValidation } from '@/types/workflow';

const createDefaultNodeData = (type: NodeType, id: string): WorkflowNodeData => {
  const baseData = { id, label: '' };
  
  switch (type) {
    case 'start':
      return {
        ...baseData,
        type: 'start',
        title: 'Start',
        label: 'Start',
        metadata: [],
      };
    case 'task':
      return {
        ...baseData,
        type: 'task',
        title: 'New Task',
        label: 'New Task',
        description: '',
        assignee: '',
        dueDate: '',
        customFields: [],
      };
    case 'approval':
      return {
        ...baseData,
        type: 'approval',
        title: 'Approval',
        label: 'Approval',
        approverRole: 'Manager',
        autoApproveThreshold: 0,
      };
    case 'automated':
      return {
        ...baseData,
        type: 'automated',
        title: 'Automated Step',
        label: 'Automated Step',
        actionId: '',
        actionParams: {},
      };
    case 'end':
      return {
        ...baseData,
        type: 'end',
        label: 'End',
        endMessage: 'Workflow completed successfully',
        showSummary: true,
      };
  }
};

export function useWorkflow() {
  const [nodes, setNodes, onNodesChange] = useNodesState<Node<WorkflowNodeData>>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [selectedNode, setSelectedNode] = useState<Node<WorkflowNodeData> | null>(null);

  const onConnect: OnConnect = useCallback(
    (connection: Connection) => {
      setEdges((eds) => addEdge({ ...connection, animated: true }, eds));
    },
    [setEdges]
  );

  const addNode = useCallback(
    (type: NodeType, position: { x: number; y: number }) => {
      const id = uuidv4();
      const newNode: Node<WorkflowNodeData> = {
        id,
        type,
        position,
        data: createDefaultNodeData(type, id),
      };
      setNodes((nds) => [...nds, newNode as any]);
      return newNode;
    },
    [setNodes]
  );

  const updateNodeData = useCallback(
    (nodeId: string, data: Partial<WorkflowNodeData>) => {
      setNodes((nds) =>
        nds.map((node) => {
          if (node.id === nodeId) {
            const updatedData = { ...node.data, ...data } as WorkflowNodeData;
            // Update label to match title for display
            if ('title' in data) {
              updatedData.label = data.title as string;
            }
            return { ...node, data: updatedData };
          }
          return node;
        }) as any
      );
      // Update selected node if it's the one being edited
      if (selectedNode?.id === nodeId) {
        setSelectedNode((prev) =>
          prev
            ? {
                ...prev,
                data: { ...prev.data, ...data } as WorkflowNodeData,
              }
            : null
        );
      }
    },
    [setNodes, selectedNode]
  );

  const deleteNode = useCallback(
    (nodeId: string) => {
      setNodes((nds) => nds.filter((node) => node.id !== nodeId) as any);
      setEdges((eds) =>
        eds.filter((edge) => edge.source !== nodeId && edge.target !== nodeId)
      );
      if (selectedNode?.id === nodeId) {
        setSelectedNode(null);
      }
    },
    [setNodes, setEdges, selectedNode]
  );

  const deleteEdge = useCallback(
    (edgeId: string) => {
      setEdges((eds) => eds.filter((edge) => edge.id !== edgeId));
    },
    [setEdges]
  );

  const selectNode = useCallback(
    (nodeId: string | null) => {
      if (nodeId === null) {
        setSelectedNode(null);
      } else {
        const node = nodes.find((n) => n.id === nodeId);
        setSelectedNode(node || null);
      }
    },
    [nodes]
  );

  const validateWorkflow = useMemo((): WorkflowValidation => {
    const errors: ValidationError[] = [];

    // Check for start node
    const startNodes = nodes.filter((n) => (n.data as WorkflowNodeData).type === 'start');
    if (startNodes.length === 0) {
      errors.push({ message: 'Workflow must have a Start node', type: 'error' });
    } else if (startNodes.length > 1) {
      errors.push({ message: 'Workflow can only have one Start node', type: 'error' });
    }

    // Check for end node
    const endNodes = nodes.filter((n) => (n.data as WorkflowNodeData).type === 'end');
    if (endNodes.length === 0) {
      errors.push({ message: 'Workflow must have an End node', type: 'error' });
    }

    // Check for disconnected nodes
    if (nodes.length > 1) {
      const connectedNodeIds = new Set<string>();
      edges.forEach((edge) => {
        connectedNodeIds.add(edge.source);
        connectedNodeIds.add(edge.target);
      });

      nodes.forEach((node) => {
        if (!connectedNodeIds.has(node.id)) {
          errors.push({
            nodeId: node.id,
            message: `Node "${(node.data as WorkflowNodeData).label || 'Unnamed'}" is not connected`,
            type: 'warning',
          });
        }
      });
    }

    // Validate individual nodes
    nodes.forEach((node) => {
      const data = node.data as WorkflowNodeData;
      if (data.type === 'task' && !data.title) {
        errors.push({
          nodeId: node.id,
          message: 'Task node requires a title',
          type: 'error',
        });
      }
      if (data.type === 'automated' && !data.actionId) {
        errors.push({
          nodeId: node.id,
          message: 'Automated step requires an action',
          type: 'warning',
        });
      }
    });

    return {
      isValid: errors.filter((e) => e.type === 'error').length === 0,
      errors,
    };
  }, [nodes, edges]);

  const exportWorkflow = useCallback(() => {
    return JSON.stringify({ nodes, edges }, null, 2);
  }, [nodes, edges]);

  const importWorkflow = useCallback(
    (json: string) => {
      try {
        const { nodes: importedNodes, edges: importedEdges } = JSON.parse(json);
        setNodes(importedNodes);
        setEdges(importedEdges);
        setSelectedNode(null);
        return true;
      } catch (e) {
        console.error('Failed to import workflow:', e);
        return false;
      }
    },
    [setNodes, setEdges]
  );

  const clearWorkflow = useCallback(() => {
    setNodes([]);
    setEdges([]);
    setSelectedNode(null);
  }, [setNodes, setEdges]);

  return {
    nodes: nodes as Node<WorkflowNodeData>[],
    edges,
    selectedNode,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addNode,
    updateNodeData,
    deleteNode,
    deleteEdge,
    selectNode,
    validateWorkflow,
    exportWorkflow,
    importWorkflow,
    clearWorkflow,
  };
}
