import { useState } from 'react';
import { StartNodeData, KeyValuePair } from '@/types/workflow';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Plus, Trash2 } from 'lucide-react';

interface StartNodeFormProps {
  data: StartNodeData;
  onChange: (data: Partial<StartNodeData>) => void;
}

export function StartNodeForm({ data, onChange }: StartNodeFormProps) {
  const [newKey, setNewKey] = useState('');
  const [newValue, setNewValue] = useState('');

  const addMetadata = () => {
    if (newKey.trim()) {
      onChange({
        metadata: [...(data.metadata || []), { key: newKey.trim(), value: newValue }],
      });
      setNewKey('');
      setNewValue('');
    }
  };

  const removeMetadata = (index: number) => {
    const newMetadata = [...(data.metadata || [])];
    newMetadata.splice(index, 1);
    onChange({ metadata: newMetadata });
  };

  const updateMetadata = (index: number, field: keyof KeyValuePair, value: string) => {
    const newMetadata = [...(data.metadata || [])];
    newMetadata[index] = { ...newMetadata[index], [field]: value };
    onChange({ metadata: newMetadata });
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title">Start Title</Label>
        <Input
          id="title"
          value={data.title || ''}
          onChange={(e) => onChange({ title: e.target.value })}
          placeholder="Enter workflow title"
        />
      </div>

      <div className="space-y-3">
        <Label>Metadata (Key-Value Pairs)</Label>
        
        {(data.metadata || []).map((item, index) => (
          <div key={index} className="flex gap-2">
            <Input
              placeholder="Key"
              value={item.key}
              onChange={(e) => updateMetadata(index, 'key', e.target.value)}
              className="flex-1"
            />
            <Input
              placeholder="Value"
              value={item.value}
              onChange={(e) => updateMetadata(index, 'value', e.target.value)}
              className="flex-1"
            />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => removeMetadata(index)}
              className="shrink-0 text-destructive hover:text-destructive"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        ))}

        <div className="flex gap-2">
          <Input
            placeholder="New key"
            value={newKey}
            onChange={(e) => setNewKey(e.target.value)}
            className="flex-1"
          />
          <Input
            placeholder="Value"
            value={newValue}
            onChange={(e) => setNewValue(e.target.value)}
            className="flex-1"
          />
          <Button
            variant="outline"
            size="icon"
            onClick={addMetadata}
            className="shrink-0"
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
