import * as React from 'react';
import { Backpack, CheckCircle2, ChevronDown, ChevronRight } from 'lucide-react';

import { Badge } from '@/components/ui/badge';

export interface TraceStepView {
  readonly id: string;
  readonly label: string;
  readonly detail?: string;
  readonly metric?: string;
}

export interface PackingTraceView {
  readonly summary: string;
  readonly steps: readonly TraceStepView[];
  readonly badges?: readonly string[];
}

interface PackingTraceAccordionProps {
  trace: PackingTraceView;
  defaultOpen?: boolean;
}

export function PackingTraceAccordion({
  trace,
  defaultOpen = false,
}: PackingTraceAccordionProps) {
  const [open, setOpen] = React.useState(defaultOpen);

  return (
    <div className="mb-3 rounded-xl border border-border/75 bg-muted/35 text-xs">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left transition-colors hover:bg-muted/60 cursor-pointer"
      >
        <div className="flex flex-wrap items-center gap-2 text-muted-foreground">
          {open ? (
            <ChevronDown className="size-3.5 shrink-0" />
          ) : (
            <ChevronRight className="size-3.5 shrink-0" />
          )}
          <Backpack className="size-3.5 shrink-0 text-indigo-600" />
          <span className="font-medium text-foreground">{trace.summary}</span>
          {trace.badges?.map((label) => (
            <Badge key={label} variant="muted" className="h-5 text-[10px]">
              {label}
            </Badge>
          ))}
        </div>
        <span className="shrink-0 text-[11px] text-muted-foreground">
          {open ? 'Ocultar pasos' : 'Ver pasos'}
        </span>
      </button>

      {open && trace.steps.length > 0 && (
        <div className="space-y-2 border-t border-border/70 px-3 py-2.5">
          {trace.steps.map((step) => (
            <div key={step.id} className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
                <div>
                  <p className="font-medium text-foreground">{step.label}</p>
                  {step.detail && (
                    <p className="text-[11px] text-muted-foreground">{step.detail}</p>
                  )}
                </div>
              </div>
              {step.metric && (
                <Badge variant="muted" className="h-5 shrink-0 text-[10px]">
                  {step.metric}
                </Badge>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
