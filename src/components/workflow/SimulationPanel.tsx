import { useState } from 'react';
import { Node, Edge } from '@xyflow/react';
import {
  Play,
  CheckCircle,
  Circle,
  AlertCircle,
  Loader2,
  Download,
  Upload,
  Trash2,
} from 'lucide-react';
import { WorkflowNodeData, SimulationResult, SimulationStep, ValidationError, NodeRuntimeStatus } from '@/types/workflow';
import { mockApi } from '@/lib/mockApi';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

interface SimulationPanelProps {
  nodes: Node<WorkflowNodeData>[];
  edges: Edge[];
  validation: { isValid: boolean; errors: ValidationError[] };
  onExport: () => string;
  onImport: (json: string) => boolean;
  onClear: () => void;
  onStepChange?: (nodeId: string, status: NodeRuntimeStatus) => void;
  onSimulationReset?: () => void;
  onCreatePage?: () => void;
}

export function SimulationPanel({
  nodes,
  edges,
  validation,
  onExport,
  onImport,
  onClear,
  onStepChange,
  onSimulationReset,
  onCreatePage,
}: SimulationPanelProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);
  const [importJson, setImportJson] = useState('');
  const [showImportDialog, setShowImportDialog] = useState(false);

  const runSimulation = async () => {
    if (nodes.length === 0) {
      toast({
        title: 'No workflow to simulate',
        description: 'Add some nodes to the canvas first.',
        variant: 'destructive',
      });
      return;
    }

    setIsRunning(true);
    setResult(null);
    setCurrentStepIndex(-1);
    onSimulationReset?.();

    const simulationResult = await mockApi.simulateWorkflow(nodes as any, edges);

    // Animate through steps
    for (let i = 0; i < simulationResult.steps.length; i++) {
      setCurrentStepIndex(i);
      onStepChange?.(simulationResult.steps[i].nodeId, 'running');
      await new Promise((resolve) => setTimeout(resolve, 500));
      onStepChange?.(simulationResult.steps[i].nodeId, 'completed');
    }

    setResult(simulationResult);
    setIsRunning(false);

    if (simulationResult.success) {
      toast({
        title: 'Simulation Complete',
        description: `Workflow executed successfully in ${simulationResult.duration}ms`,
      });
    } else {
      toast({
        title: 'Simulation Failed',
        description: simulationResult.errors[0] || 'Unknown error occurred',
        variant: 'destructive',
      });
    }
  };

  const handleExport = () => {
    const json = onExport();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'workflow.json';
    a.click();
    URL.revokeObjectURL(url);
    toast({
      title: 'Workflow Exported',
      description: 'Your workflow has been downloaded as JSON.',
    });
  };

  const handleImport = () => {
    try {
      const success = onImport(importJson);
      if (success) {
        setShowImportDialog(false);
        setImportJson('');
        toast({
          title: 'Workflow Imported',
          description: 'Your workflow has been loaded successfully.',
        });
      } else {
        throw new Error('Invalid JSON format');
      }
    } catch (e) {
      toast({
        title: 'Import Failed',
        description: 'Invalid workflow JSON format.',
        variant: 'destructive',
      });
    }
  };

  const handleClear = () => {
    onClear();
    setResult(null);
    setCurrentStepIndex(-1);
    onSimulationReset?.();
    toast({
      title: 'Canvas Cleared',
      description: 'All nodes and connections have been removed.',
    });
  };

  const handleResetResults = () => {
    setResult(null);
    setCurrentStepIndex(-1);
    onSimulationReset?.();
    toast({
      title: 'Simulation View Reset',
      description: 'Progress and statuses have been cleared.',
    });
  };

  const getStepIcon = (step: SimulationStep, index: number) => {
    if (index < currentStepIndex || step.status === 'completed') {
      return <CheckCircle className="w-4 h-4 text-node-start" />;
    }
    if (index === currentStepIndex && isRunning) {
      return <Loader2 className="w-4 h-4 text-primary animate-spin" />;
    }
    if (step.status === 'failed') {
      return <AlertCircle className="w-4 h-4 text-destructive" />;
    }
    return <Circle className="w-4 h-4 text-muted-foreground" />;
  };

  return (
    <div className="p-4 space-y-4">
      {/* Actions */}
      <div className="space-y-2">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Actions
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <Button
            onClick={runSimulation}
            disabled={isRunning || nodes.length === 0}
            className="w-full"
          >
            {isRunning ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Play className="w-4 h-4 mr-2" />
            )}
            {isRunning ? 'Running...' : 'Simulate'}
          </Button>
          <Button
            variant="outline"
            onClick={handleExport}
            disabled={nodes.length === 0}
            className="w-full"
          >
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
            <DialogTrigger asChild>
              <Button variant="outline" className="w-full">
                <Upload className="w-4 h-4 mr-2" />
                Import
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Import Workflow</DialogTitle>
              </DialogHeader>
              <Textarea
                placeholder="Paste workflow JSON here..."
                value={importJson}
                onChange={(e) => setImportJson(e.target.value)}
                rows={10}
              />
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowImportDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={handleImport}>Import</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Button
            variant="outline"
            onClick={handleClear}
            disabled={nodes.length === 0}
            className="w-full text-destructive hover:text-destructive"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Clear
          </Button>
          <Button variant="outline" onClick={handleResetResults} className="w-full">
            Reset Results
          </Button>
          {onCreatePage && (
            <Button variant="secondary" onClick={onCreatePage} className="w-full">
              New Page
            </Button>
          )}
        </div>
      </div>

      {/* Validation Status */}
      {validation.errors.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Validation
          </h3>
          <div className="space-y-1">
            {validation.errors.map((error, index) => (
              <div
                key={index}
                className={cn(
                  'flex items-start gap-2 p-2 rounded-lg text-xs',
                  error.type === 'error'
                    ? 'bg-destructive/10 text-destructive'
                    : 'bg-node-approval/10 text-node-approval'
                )}
              >
                <AlertCircle className="w-3 h-3 mt-0.5 shrink-0" />
                <span>{error.message}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Simulation Results */}
      {(result || isRunning) && (
        <div className="space-y-2">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Simulation {isRunning ? 'Progress' : 'Results'}
          </h3>
          <ScrollArea className="h-64">
            <div className="space-y-2 pr-2">
              {result?.errors && result.errors.length > 0 ? (
                result.errors.map((error, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-2 p-2 rounded-lg bg-destructive/10 text-destructive text-xs"
                  >
                    <AlertCircle className="w-3 h-3 mt-0.5 shrink-0" />
                    <span>{error}</span>
                  </div>
                ))
              ) : (
                result?.steps.map((step, index) => (
                  <div
                    key={step.nodeId}
                    className={cn(
                      'flex items-start gap-3 p-3 rounded-lg border transition-all duration-300',
                      index <= currentStepIndex
                        ? 'bg-card border-border'
                        : 'bg-muted/50 border-transparent opacity-50'
                    )}
                  >
                    <div className="mt-0.5">{getStepIcon(step, index)}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {step.nodeName}
                      </p>
                      <p className="text-xs text-muted-foreground">{step.message}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
          {result && !isRunning && (
            <div className="text-xs text-muted-foreground text-center pt-2 border-t">
              Completed in {result.duration}ms
            </div>
          )}
        </div>
      )}

      {/* Stats */}
      <div className="space-y-2">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Stats
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <div className="p-3 rounded-lg bg-muted/50">
            <p className="text-2xl font-bold text-foreground">{nodes.length}</p>
            <p className="text-xs text-muted-foreground">Nodes</p>
          </div>
          <div className="p-3 rounded-lg bg-muted/50">
            <p className="text-2xl font-bold text-foreground">{edges.length}</p>
            <p className="text-xs text-muted-foreground">Connections</p>
          </div>
        </div>
      </div>
    </div>
  );
}
