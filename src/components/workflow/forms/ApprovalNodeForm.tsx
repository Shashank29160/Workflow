import { ApprovalNodeData } from '@/types/workflow';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface ApprovalNodeFormProps {
  data: ApprovalNodeData;
  onChange: (data: Partial<ApprovalNodeData>) => void;
}

const approverRoles = [
  'Manager',
  'HRBP',
  'Director',
  'VP',
  'CEO',
  'Finance',
  'Legal',
  'IT Admin',
  'Custom',
];

export function ApprovalNodeForm({ data, onChange }: ApprovalNodeFormProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          value={data.title || ''}
          onChange={(e) => onChange({ title: e.target.value })}
          placeholder="Enter approval title"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="approverRole">Approver Role</Label>
        <Select
          value={data.approverRole || 'Manager'}
          onValueChange={(value) => onChange({ approverRole: value })}
        >
          <SelectTrigger id="approverRole">
            <SelectValue placeholder="Select approver role" />
          </SelectTrigger>
          <SelectContent>
            {approverRoles.map((role) => (
              <SelectItem key={role} value={role}>
                {role}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="threshold">Auto-Approve Threshold</Label>
        <Input
          id="threshold"
          type="number"
          min={0}
          value={data.autoApproveThreshold || 0}
          onChange={(e) =>
            onChange({ autoApproveThreshold: parseInt(e.target.value) || 0 })
          }
          placeholder="0 = no auto-approve"
        />
        <p className="text-xs text-muted-foreground">
          Automatically approve if value is less than or equal to this threshold. Set to
          0 to disable.
        </p>
      </div>
    </div>
  );
}
