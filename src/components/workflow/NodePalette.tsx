import { Play, ClipboardList, CheckCircle, Zap, Square } from 'lucide-react';
import { NodeType } from '@/types/workflow';
import { cn } from '@/lib/utils';

interface NodePaletteItem {
  type: NodeType;
  label: string;
  description: string;
  icon: React.ReactNode;
  colorClass: string;
  bgClass: string;
}

const nodeItems: NodePaletteItem[] = [
  {
    type: 'start',
    label: 'Start',
    description: 'Workflow entry point',
    icon: <Play className="w-4 h-4" />,
    colorClass: 'text-node-start',
    bgClass: 'bg-node-start-bg border-node-start/50 hover:border-node-start',
  },
  {
    type: 'task',
    label: 'Task',
    description: 'Human task step',
    icon: <ClipboardList className="w-4 h-4" />,
    colorClass: 'text-node-task',
    bgClass: 'bg-node-task-bg border-node-task/50 hover:border-node-task',
  },
  {
    type: 'approval',
    label: 'Approval',
    description: 'Manager approval',
    icon: <CheckCircle className="w-4 h-4" />,
    colorClass: 'text-node-approval',
    bgClass: 'bg-node-approval-bg border-node-approval/50 hover:border-node-approval',
  },
  {
    type: 'automated',
    label: 'Automated',
    description: 'System action',
    icon: <Zap className="w-4 h-4" />,
    colorClass: 'text-node-automated',
    bgClass: 'bg-node-automated-bg border-node-automated/50 hover:border-node-automated',
  },
  {
    type: 'end',
    label: 'End',
    description: 'Workflow exit',
    icon: <Square className="w-4 h-4" />,
    colorClass: 'text-node-end',
    bgClass: 'bg-node-end-bg border-node-end/50 hover:border-node-end',
  },
];

interface NodePaletteProps {
  onDragStart: (event: React.DragEvent, nodeType: NodeType) => void;
}

export function NodePalette({ onDragStart }: NodePaletteProps) {
  return (
    <div className="space-y-2">
      <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-1">
        Nodes
      </h3>
      <div className="space-y-1.5">
        {nodeItems.map((item) => (
          <div
            key={item.type}
            draggable
            onDragStart={(e) => onDragStart(e, item.type)}
            className={cn(
              'flex items-center gap-3 p-3 rounded-lg border-2 cursor-grab transition-all duration-200',
              'hover:shadow-node active:cursor-grabbing active:shadow-node-hover',
              item.bgClass
            )}
          >
            <div
              className={cn(
                'flex items-center justify-center w-8 h-8 rounded-full bg-background/50',
                item.colorClass
              )}
            >
              {item.icon}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground">{item.label}</p>
              <p className="text-xs text-muted-foreground">{item.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
