import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { CheckCircle, UserCheck } from 'lucide-react';
import { ApprovalNodeData } from '@/types/workflow';
import { cn } from '@/lib/utils';
import { NodeStatusBadge } from '../NodeStatusBadge';

interface ApprovalNodeProps {
  data: ApprovalNodeData;
  selected?: boolean;
}

export const ApprovalNode = memo(({ data, selected }: ApprovalNodeProps) => {
  return (
    <div
      className={cn(
        'min-w-[180px] rounded-lg border-2 bg-node-approval-bg shadow-node transition-all duration-200',
        selected
          ? 'border-node-approval shadow-node-hover ring-2 ring-node-approval/30'
          : 'border-node-approval/50 hover:shadow-node-hover hover:border-node-approval'
      )}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!bg-node-approval !border-node-approval-bg"
      />

      <div className="flex items-center gap-2 px-4 py-3 border-b border-node-approval/20">
        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-node-approval/20">
          <CheckCircle className="w-4 h-4 text-node-approval" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-foreground truncate">
            {data.title || 'Approval'}
          </p>
          <p className="text-xs text-muted-foreground">Approval Step</p>
        </div>
        <NodeStatusBadge status={data.status} />
      </div>

      <div className="px-4 py-2 space-y-2">
        <div className="flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-node-approval" />
          <span className="text-sm text-foreground">
            {data.approverRole || 'Manager'}
          </span>
        </div>

        {data.autoApproveThreshold > 0 && (
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Auto-approve if:</span>
            <span className="px-2 py-0.5 rounded bg-node-approval/10 text-foreground font-medium">
              ≤ {data.autoApproveThreshold}
            </span>
          </div>
        )}
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="!bg-node-approval !border-node-approval-bg"
      />
    </div>
  );
});

ApprovalNode.displayName = 'ApprovalNode';
