import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Square, FileText } from 'lucide-react';
import { EndNodeData } from '@/types/workflow';
import { cn } from '@/lib/utils';
import { NodeStatusBadge } from '../NodeStatusBadge';

interface EndNodeProps {
  data: EndNodeData;
  selected?: boolean;
}

export const EndNode = memo(({ data, selected }: EndNodeProps) => {
  return (
    <div
      className={cn(
        'min-w-[180px] rounded-lg border-2 bg-node-end-bg shadow-node transition-all duration-200',
        selected
          ? 'border-node-end shadow-node-hover ring-2 ring-node-end/30'
          : 'border-node-end/50 hover:shadow-node-hover hover:border-node-end'
      )}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!bg-node-end !border-node-end-bg"
      />

      <div className="flex items-center gap-2 px-4 py-3 border-b border-node-end/20">
        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-node-end/20">
          <Square className="w-4 h-4 text-node-end" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-foreground truncate">End</p>
          <p className="text-xs text-muted-foreground">Workflow Exit</p>
        </div>
        <NodeStatusBadge status={data.status} />
      </div>

      <div className="px-4 py-2 space-y-2">
        {data.endMessage && (
          <p className="text-xs text-muted-foreground line-clamp-2">
            {data.endMessage}
          </p>
        )}

        {data.showSummary && (
          <div className="flex items-center gap-1 text-xs text-node-end">
            <FileText className="w-3 h-3" />
            <span>Show summary</span>
          </div>
        )}
      </div>
    </div>
  );
});

EndNode.displayName = 'EndNode';
