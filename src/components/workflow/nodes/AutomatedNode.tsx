import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Zap, Settings } from 'lucide-react';
import { AutomatedNodeData, AutomatedAction } from '@/types/workflow';
import { cn } from '@/lib/utils';
import { NodeStatusBadge } from '../NodeStatusBadge';

interface AutomatedNodeProps {
  data: AutomatedNodeData & { actions?: AutomatedAction[] };
  selected?: boolean;
}

export const AutomatedNode = memo(({ data, selected }: AutomatedNodeProps) => {
  const action = data.actions?.find((a) => a.id === data.actionId);
  const paramCount = Object.keys(data.actionParams || {}).filter(
    (k) => data.actionParams[k]
  ).length;

  return (
    <div
      className={cn(
        'min-w-[180px] rounded-lg border-2 bg-node-automated-bg shadow-node transition-all duration-200',
        selected
          ? 'border-node-automated shadow-node-hover ring-2 ring-node-automated/30'
          : 'border-node-automated/50 hover:shadow-node-hover hover:border-node-automated'
      )}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!bg-node-automated !border-node-automated-bg"
      />

      <div className="flex items-center gap-2 px-4 py-3 border-b border-node-automated/20">
        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-node-automated/20">
          <Zap className="w-4 h-4 text-node-automated" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-foreground truncate">
            {data.title || 'Automated Step'}
          </p>
          <p className="text-xs text-muted-foreground">System Action</p>
        </div>
        <NodeStatusBadge status={data.status} />
      </div>

      <div className="px-4 py-2 space-y-2">
        <div className="flex items-center gap-2">
          <Settings className="w-4 h-4 text-node-automated" />
          <span className="text-sm text-foreground truncate">
            {action?.label || 'Select action...'}
          </span>
        </div>

        {action && paramCount > 0 && (
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Parameters:</span>
            <span className="px-2 py-0.5 rounded bg-node-automated/10 text-foreground font-medium">
              {paramCount}/{action.params.length} set
            </span>
          </div>
        )}

        {!action && (
          <p className="text-xs text-node-approval italic">
            Configure action
          </p>
        )}
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="!bg-node-automated !border-node-automated-bg"
      />
    </div>
  );
});

AutomatedNode.displayName = 'AutomatedNode';
