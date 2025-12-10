import { AutomatedAction, SimulationResult, SimulationStep, WorkflowNodeData, NodeType } from '@/types/workflow';
import { Node, Edge } from '@xyflow/react';

// Mock automated actions
const automatedActions: AutomatedAction[] = [
  { id: 'send_email', label: 'Send Email', params: ['to', 'subject', 'body'] },
  { id: 'generate_doc', label: 'Generate Document', params: ['template', 'recipient'] },
  { id: 'update_record', label: 'Update HR Record', params: ['recordId', 'field', 'value'] },
  { id: 'notify_slack', label: 'Send Slack Notification', params: ['channel', 'message'] },
  { id: 'create_ticket', label: 'Create Support Ticket', params: ['title', 'priority', 'assignee'] },
  { id: 'schedule_meeting', label: 'Schedule Meeting', params: ['attendees', 'duration', 'topic'] },
  { id: 'upload_to_drive', label: 'Upload to Drive', params: ['folder', 'fileName'] },
  { id: 'send_sms', label: 'Send SMS', params: ['phoneNumber', 'message'] },
];

// Simulate network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const mockApi = {
  // GET /automations
  async getAutomations(): Promise<AutomatedAction[]> {
    await delay(300);
    return automatedActions;
  },

  // POST /simulate
  async simulateWorkflow(
    nodes: Node[],
    edges: Edge[]
  ): Promise<SimulationResult> {
    await delay(500);

    const steps: SimulationStep[] = [];
    const errors: string[] = [];
    const startTime = Date.now();

    // Validate workflow structure
    const startNodes = nodes.filter(n => (n.data as WorkflowNodeData).type === 'start');
    const endNodes = nodes.filter(n => (n.data as WorkflowNodeData).type === 'end');

    if (startNodes.length === 0) {
      errors.push('Workflow must have a Start node');
    }
    if (startNodes.length > 1) {
      errors.push('Workflow can only have one Start node');
    }
    if (endNodes.length === 0) {
      errors.push('Workflow must have an End node');
    }

    // Check for disconnected nodes
    const connectedNodeIds = new Set<string>();
    edges.forEach(edge => {
      connectedNodeIds.add(edge.source);
      connectedNodeIds.add(edge.target);
    });

    nodes.forEach(node => {
      if (!connectedNodeIds.has(node.id) && nodes.length > 1) {
        errors.push(`Node "${(node.data as WorkflowNodeData).label}" is not connected`);
      }
    });

    if (errors.length > 0) {
      return {
        success: false,
        steps: [],
        errors,
        duration: Date.now() - startTime,
      };
    }

    // Build execution order using topological sort
    const nodeMap = new Map(nodes.map(n => [n.id, n]));
    const adjList = new Map<string, string[]>();
    const inDegree = new Map<string, number>();

    nodes.forEach(n => {
      adjList.set(n.id, []);
      inDegree.set(n.id, 0);
    });

    edges.forEach(e => {
      adjList.get(e.source)?.push(e.target);
      inDegree.set(e.target, (inDegree.get(e.target) || 0) + 1);
    });

    // Start with nodes that have no incoming edges (should be start node)
    const queue: string[] = [];
    inDegree.forEach((degree, nodeId) => {
      if (degree === 0) queue.push(nodeId);
    });

    const executionOrder: string[] = [];
    while (queue.length > 0) {
      const nodeId = queue.shift()!;
      executionOrder.push(nodeId);

      adjList.get(nodeId)?.forEach(neighbor => {
        const newDegree = (inDegree.get(neighbor) || 1) - 1;
        inDegree.set(neighbor, newDegree);
        if (newDegree === 0) {
          queue.push(neighbor);
        }
      });
    }

    // Detect cycles
    if (executionOrder.length !== nodes.length) {
      errors.push('Workflow contains a cycle');
      return {
        success: false,
        steps: [],
        errors,
        duration: Date.now() - startTime,
      };
    }

    // Simulate execution
    for (const nodeId of executionOrder) {
      const node = nodeMap.get(nodeId);
      if (!node) continue;

      const nodeData = node.data as WorkflowNodeData;
      const step: SimulationStep = {
        nodeId,
        nodeName: nodeData.label || getNodeTitle(nodeData) || `${nodeData.type} Node`,
        nodeType: nodeData.type,
        status: 'running',
        message: getStepMessage(nodeData),
        timestamp: Date.now(),
      };

      steps.push(step);
      await delay(300 + Math.random() * 200);
      step.status = 'completed';
    }

    return {
      success: true,
      steps,
      errors: [],
      duration: Date.now() - startTime,
    };
  },
};

function getNodeTitle(nodeData: WorkflowNodeData): string {
  if (nodeData.type === 'end') {
    return 'End';
  }
  return nodeData.title || '';
}

function getStepMessage(nodeData: WorkflowNodeData): string {
  switch (nodeData.type) {
    case 'start':
      return `Workflow started: ${nodeData.title}`;
    case 'task':
      return `Task "${nodeData.title}" assigned to ${nodeData.assignee || 'unassigned'}`;
    case 'approval':
      return `Awaiting approval from ${nodeData.approverRole || 'Manager'}`;
    case 'automated':
      const action = automatedActions.find(a => a.id === nodeData.actionId);
      return `Executing: ${action?.label || 'Unknown action'}`;
    case 'end':
      return nodeData.endMessage || 'Workflow completed';
    default:
      return 'Processing...';
  }
}
