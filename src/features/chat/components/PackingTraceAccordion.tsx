import * as React from 'react';
import { Check, ChevronDown } from 'lucide-react';

import { cn } from '@/lib/utils';

export interface TraceStepView {
  readonly id: string;
  readonly label: string;
  readonly detail?: string;
  readonly metric?: string;
}

export interface PackingTraceView {
  readonly summary: string;
  readonly steps: readonly TraceStepView[];
}

interface PackingTraceAccordionProps {
  trace: PackingTraceView;
  defaultOpen?: boolean;
}

/** Traza colapsable de cómo empacó la Mochila. */
export function PackingTraceAccordion({ trace, defaultOpen = false }: PackingTraceAccordionProps) {
  const [open, setOpen] = React.useState(defaultOpen);
  const panelId = React.useId();

  return (
    <div className="rounded-md border border-border">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-md px-3 py-2 text-left transition-colors duration-150 ease-standard hover:bg-muted"
      >
        <span className="text-caption font-semibold">{trace.summary}</span>
        <span className="inline-flex shrink-0 items-center gap-1 text-caption text-muted-foreground">
          {open ? 'Ocultar pasos' : 'Ver pasos'}
          <ChevronDown
            className={cn(
              'size-4 motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-standard',
              open && 'rotate-180',
            )}
            aria-hidden="true"
          />
        </span>
      </button>

      {open && (
        <ol id={panelId} className="flex flex-col gap-3 border-t border-border px-3 py-3 animate-in fade-in-0 duration-150">
          {trace.steps.map((step, index) => (
            <li key={step.id} className="grid grid-cols-[20px_minmax(0,1fr)] gap-x-2">
              <Check className="mt-0.5 size-4 text-state-in" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-caption font-semibold">
                  {index + 1}. {step.label}
                </p>
                {step.detail && <p className="text-caption text-muted-foreground">{step.detail}</p>}
                {step.metric && <p className="text-caption font-semibold tabular">{step.metric}</p>}
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
