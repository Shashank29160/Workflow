import { Badge } from '@/components/ui/badge';
import { NodeRuntimeStatus } from '@/types/workflow';
import { cn } from '@/lib/utils';

interface NodeStatusBadgeProps {
  status?: NodeRuntimeStatus;
}

const STATUS_LABELS: Record<NodeRuntimeStatus, string> = {
  idle: 'Idle',
  running: 'Running',
  completed: 'Completed',
  failed: 'Failed',
};

export function NodeStatusBadge({ status = 'idle' }: NodeStatusBadgeProps) {
  if (status === 'idle') return null;

  return (
    <Badge
      variant="outline"
      className={cn(
        'text-[10px] font-semibold uppercase tracking-wide border-2',
        status === 'running' && 'border-primary/50 text-primary',
        status === 'completed' && 'border-node-start/60 text-node-start',
        status === 'failed' && 'border-destructive/60 text-destructive'
      )}
    >
      {STATUS_LABELS[status]}
    </Badge>
  );
}

