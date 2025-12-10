import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { ClipboardList, User, Calendar } from 'lucide-react';
import { TaskNodeData } from '@/types/workflow';
import { cn } from '@/lib/utils';
import { NodeStatusBadge } from '../NodeStatusBadge';

interface TaskNodeProps {
  data: TaskNodeData;
  selected?: boolean;
}

export const TaskNode = memo(({ data, selected }: TaskNodeProps) => {
  return (
    <div
      className={cn(
        'min-w-[200px] max-w-[280px] rounded-lg border-2 bg-node-task-bg shadow-node transition-all duration-200',
        selected
          ? 'border-node-task shadow-node-hover ring-2 ring-node-task/30'
          : 'border-node-task/50 hover:shadow-node-hover hover:border-node-task'
      )}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!bg-node-task !border-node-task-bg"
      />

      <div className="flex items-center gap-2 px-4 py-3 border-b border-node-task/20">
        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-node-task/20">
          <ClipboardList className="w-4 h-4 text-node-task" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-foreground truncate">
            {data.title || 'Task'}
          </p>
          <p className="text-xs text-muted-foreground">Human Task</p>
        </div>
        <NodeStatusBadge status={data.status} />
      </div>

      <div className="px-4 py-2 space-y-2">
        {data.description && (
          <p className="text-xs text-muted-foreground line-clamp-2">
            {data.description}
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          {data.assignee && (
            <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-node-task/10 text-xs">
              <User className="w-3 h-3 text-node-task" />
              <span className="text-foreground truncate max-w-[80px]">
                {data.assignee}
              </span>
            </div>
          )}
          {data.dueDate && (
            <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-node-task/10 text-xs">
              <Calendar className="w-3 h-3 text-node-task" />
              <span className="text-foreground">{data.dueDate}</span>
            </div>
          )}
        </div>

        {data.customFields && data.customFields.length > 0 && (
          <div className="pt-1 border-t border-node-task/10">
            <p className="text-xs text-muted-foreground">
              {data.customFields.length} custom field{data.customFields.length !== 1 && 's'}
            </p>
          </div>
        )}
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="!bg-node-task !border-node-task-bg"
      />
    </div>
  );
});

TaskNode.displayName = 'TaskNode';
