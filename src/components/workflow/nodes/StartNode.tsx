import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Play } from 'lucide-react';
import { StartNodeData } from '@/types/workflow';
import { cn } from '@/lib/utils';
import { NodeStatusBadge } from '../NodeStatusBadge';

interface StartNodeProps {
  data: StartNodeData;
  selected?: boolean;
}

export const StartNode = memo(({ data, selected }: StartNodeProps) => {
  return (
    <div
      className={cn(
        'min-w-[180px] rounded-lg border-2 bg-node-start-bg shadow-node transition-all duration-200',
        selected
          ? 'border-node-start shadow-node-hover ring-2 ring-node-start/30'
          : 'border-node-start/50 hover:shadow-node-hover hover:border-node-start'
      )}
    >
      <div className="flex items-center gap-2 px-4 py-3 border-b border-node-start/20">
        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-node-start/20">
          <Play className="w-4 h-4 text-node-start" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-foreground truncate">
            {data.title || 'Start'}
          </p>
          <p className="text-xs text-muted-foreground">Workflow Entry</p>
        </div>
        <NodeStatusBadge status={data.status} />
      </div>

      {data.metadata && data.metadata.length > 0 && (
        <div className="px-4 py-2 space-y-1">
          {data.metadata.slice(0, 2).map((item, index) => (
            <div key={index} className="flex items-center text-xs text-muted-foreground">
              <span className="font-medium">{item.key}:</span>
              <span className="ml-1 truncate">{item.value}</span>
            </div>
          ))}
          {data.metadata.length > 2 && (
            <p className="text-xs text-muted-foreground">
              +{data.metadata.length - 2} more
            </p>
          )}
        </div>
      )}

      <Handle
        type="source"
        position={Position.Bottom}
        className="!bg-node-start !border-node-start-bg"
      />
    </div>
  );
});

StartNode.displayName = 'StartNode';
