import { Node } from '@xyflow/react';
import { X, Trash2, Play, ClipboardList, CheckCircle, Zap, Square } from 'lucide-react';
import { WorkflowNodeData, NodeType } from '@/types/workflow';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { StartNodeForm } from './forms/StartNodeForm';
import { TaskNodeForm } from './forms/TaskNodeForm';
import { ApprovalNodeForm } from './forms/ApprovalNodeForm';
import { AutomatedNodeForm } from './forms/AutomatedNodeForm';
import { EndNodeForm } from './forms/EndNodeForm';
import { cn } from '@/lib/utils';

interface NodeConfigPanelProps {
  node: Node<WorkflowNodeData>;
  onClose: () => void;
  onUpdate: (data: Partial<WorkflowNodeData>) => void;
  onDelete: () => void;
}

const nodeIcons: Record<NodeType, React.ComponentType<{ className?: string }>> = {
  start: Play,
  task: ClipboardList,
  approval: CheckCircle,
  automated: Zap,
  end: Square,
};

const nodeColors: Record<NodeType, string> = {
  start: 'text-node-start bg-node-start-bg border-node-start',
  task: 'text-node-task bg-node-task-bg border-node-task',
  approval: 'text-node-approval bg-node-approval-bg border-node-approval',
  automated: 'text-node-automated bg-node-automated-bg border-node-automated',
  end: 'text-node-end bg-node-end-bg border-node-end',
};

const nodeLabels: Record<NodeType, string> = {
  start: 'Start Node',
  task: 'Task Node',
  approval: 'Approval Node',
  automated: 'Automated Step',
  end: 'End Node',
};

export function NodeConfigPanel({
  node,
  onClose,
  onUpdate,
  onDelete,
}: NodeConfigPanelProps) {
  const data = node.data as WorkflowNodeData;
  const Icon = nodeIcons[data.type];
  const colorClass = nodeColors[data.type];

  return (
    <div className="w-80 h-full bg-panel border-l border-panel-border flex flex-col animate-slide-in-right">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-panel-border">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              'flex items-center justify-center w-10 h-10 rounded-lg border-2',
              colorClass
            )}
          >
            <Icon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">{nodeLabels[data.type]}</h3>
            <p className="text-xs text-muted-foreground">Configure this node</p>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>
      </div>

      {/* Form */}
      <ScrollArea className="flex-1">
        <div className="p-4">
          {data.type === 'start' && (
            <StartNodeForm data={data} onChange={onUpdate} />
          )}
          {data.type === 'task' && (
            <TaskNodeForm data={data} onChange={onUpdate} />
          )}
          {data.type === 'approval' && (
            <ApprovalNodeForm data={data} onChange={onUpdate} />
          )}
          {data.type === 'automated' && (
            <AutomatedNodeForm data={data} onChange={onUpdate} />
          )}
          {data.type === 'end' && (
            <EndNodeForm data={data} onChange={onUpdate} />
          )}
        </div>
      </ScrollArea>

      {/* Footer */}
      <div className="p-4 border-t border-panel-border">
        <Separator className="mb-4" />
        <Button
          variant="destructive"
          className="w-full"
          onClick={onDelete}
        >
          <Trash2 className="w-4 h-4 mr-2" />
          Delete Node
        </Button>
      </div>
    </div>
  );
}
