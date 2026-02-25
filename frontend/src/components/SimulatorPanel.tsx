import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Loader2, Play, CheckCircle2, XCircle } from 'lucide-react';
import { cn } from '../lib/utils';

interface SimulatorPanelProps {
  title: string;
  description: string;
  inputLabel: string;
  inputPlaceholder: string;
  buttonLabel: string;
  icon: React.ReactNode;
  onSimulate: (value: string) => Promise<void>;
  accentColor?: 'teal' | 'green';
}

interface SimResult {
  success: boolean;
  message: string;
  timestamp: string;
  inputValue: string;
}

export default function SimulatorPanel({
  title,
  description,
  inputLabel,
  inputPlaceholder,
  buttonLabel,
  icon,
  onSimulate,
  accentColor = 'teal'
}: SimulatorPanelProps) {
  const [value, setValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SimResult | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!value.trim()) return;

    setIsLoading(true);
    setResult(null);

    try {
      await onSimulate(value.trim());
      setResult({
        success: true,
        message: 'Attendance marked successfully.',
        timestamp: new Date().toISOString(),
        inputValue: value.trim()
      });
    } catch (err: any) {
      setResult({
        success: false,
        message: err?.message ?? 'An error occurred.',
        timestamp: new Date().toISOString(),
        inputValue: value.trim()
      });
    } finally {
      setIsLoading(false);
    }
  };

  const responseJson = result
    ? JSON.stringify(
        {
          success: result.success,
          message: result.message,
          data: result.success
            ? {
                inputId: result.inputValue,
                markedAt: result.timestamp,
                status: 'present'
              }
            : null,
          error: result.success ? null : result.message,
          timestamp: result.timestamp
        },
        null,
        2
      )
    : null;

  return (
    <Card className="shadow-card">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              'w-10 h-10 rounded-xl flex items-center justify-center',
              accentColor === 'teal' ? 'bg-primary/15 text-primary' : 'bg-success/15 text-success'
            )}
          >
            {icon}
          </div>
          <div>
            <CardTitle className="text-base">{title}</CardTitle>
            <CardDescription className="text-xs mt-0.5">{description}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor={`sim-${title}`} className="text-sm">
              {inputLabel}
            </Label>
            <div className="flex gap-2">
              <Input
                id={`sim-${title}`}
                placeholder={inputPlaceholder}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                disabled={isLoading}
                className="font-mono text-sm"
              />
              <Button
                type="submit"
                disabled={isLoading || !value.trim()}
                className={cn(
                  'whitespace-nowrap',
                  accentColor === 'green' && 'bg-success hover:bg-success/90 text-success-foreground'
                )}
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 mr-1.5" />
                    {buttonLabel}
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>

        {/* Response display */}
        {result && (
          <div className="space-y-2 animate-fade-in">
            <div className="flex items-center gap-2">
              {result.success ? (
                <CheckCircle2 className="w-4 h-4 text-success" />
              ) : (
                <XCircle className="w-4 h-4 text-destructive" />
              )}
              <span
                className={cn(
                  'text-sm font-medium',
                  result.success ? 'text-success' : 'text-destructive'
                )}
              >
                {result.success ? 'Success' : 'Error'}
              </span>
            </div>
            <pre
              className="code-block text-xs overflow-x-auto max-h-48"
              style={{ background: '#1e1e2e', color: result.success ? '#a6e3a1' : '#f38ba8' }}
            >
              {responseJson}
            </pre>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
