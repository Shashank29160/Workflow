import { useEffect, useState } from 'react';
import { AutomatedNodeData, AutomatedAction } from '@/types/workflow';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { mockApi } from '@/lib/mockApi';
import { Loader2 } from 'lucide-react';

interface AutomatedNodeFormProps {
  data: AutomatedNodeData;
  onChange: (data: Partial<AutomatedNodeData>) => void;
}

export function AutomatedNodeForm({ data, onChange }: AutomatedNodeFormProps) {
  const [actions, setActions] = useState<AutomatedAction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    mockApi.getAutomations().then((result) => {
      setActions(result);
      setLoading(false);
    });
  }, []);

  const selectedAction = actions.find((a) => a.id === data.actionId);

  const handleActionChange = (actionId: string) => {
    onChange({
      actionId,
      actionParams: {}, // Reset params when action changes
    });
  };

  const handleParamChange = (param: string, value: string) => {
    onChange({
      actionParams: {
        ...data.actionParams,
        [param]: value,
      },
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          value={data.title || ''}
          onChange={(e) => onChange({ title: e.target.value })}
          placeholder="Enter step title"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="action">Action</Label>
        <Select value={data.actionId || ''} onValueChange={handleActionChange}>
          <SelectTrigger id="action">
            <SelectValue placeholder="Select an action" />
          </SelectTrigger>
          <SelectContent>
            {actions.map((action) => (
              <SelectItem key={action.id} value={action.id}>
                {action.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {selectedAction && selectedAction.params.length > 0 && (
        <div className="space-y-3 pt-2 border-t">
          <Label className="text-muted-foreground">Action Parameters</Label>
          {selectedAction.params.map((param) => (
            <div key={param} className="space-y-1">
              <Label htmlFor={param} className="text-sm capitalize">
                {param.replace(/([A-Z])/g, ' $1').trim()}
              </Label>
              <Input
                id={param}
                value={data.actionParams?.[param] || ''}
                onChange={(e) => handleParamChange(param, e.target.value)}
                placeholder={`Enter ${param}`}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
