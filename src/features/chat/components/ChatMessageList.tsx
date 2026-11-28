import * as React from 'react';
import { Loader2, PanelRightOpen } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  PackingTraceAccordion,
  type PackingTraceView,
} from '@/features/chat/components/PackingTraceAccordion';
import { usePrefersReducedMotion } from '@/hooks/use-media-query';
import { formatTokens } from '@/lib/format';
import { cn } from '@/lib/utils';

/** Par pregunta y respuesta de un turno. */
export interface ChatTurnView {
  readonly id: string;
  readonly number: number;
  readonly question: string;
  readonly answer: string;
  readonly inputTokens: number;
  /** null = sin medir. */
  readonly outputTokens: number | null;
  readonly trace: PackingTraceView;
}

interface ChatMessageListProps {
  turns: readonly ChatTurnView[];
  selectedTurnId?: string | null;
  isSending?: boolean;
  onInspectTurn?: (turnId: string) => void;
}

export function ChatMessageList({
  turns,
  selectedTurnId = null,
  isSending = false,
  onInspectTurn,
}: ChatMessageListProps) {
  const bottomRef = React.useRef<HTMLLIElement>(null);
  const reduceMotion = usePrefersReducedMotion();

  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'end' });
  }, [turns.length, isSending, reduceMotion]);

  return (
    <ol className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-6 sm:px-6" aria-label="Conversación">
      {turns.map((turn) => {
        const isSelected = turn.id === selectedTurnId;
        return (
          <li key={turn.id} className="flex flex-col gap-3 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-1 duration-200">
            <div className="flex justify-end">
              <p className="max-w-[85%] rounded-lg bg-muted px-4 py-3 text-body text-pretty whitespace-pre-wrap">
                <span className="sr-only">Tu pregunta: </span>
                {turn.question}
              </p>
            </div>

            <article
              aria-label={`Respuesta del turno ${turn.number}`}
              className={cn(
                'flex flex-col gap-3 rounded-lg border p-4 transition-colors duration-200 ease-standard',
                isSelected ? 'border-primary' : 'border-border',
              )}
            >
              <PackingTraceAccordion trace={turn.trace} />
              <p className="text-body text-pretty whitespace-pre-wrap">{turn.answer}</p>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                <p className="text-caption text-muted-foreground tabular">
                  Entrada: <span className="font-semibold text-foreground">{formatTokens(turn.inputTokens)}</span>
                  {' · '}
                  Salida:{' '}
                  <span className="font-semibold text-foreground">
                    {turn.outputTokens === null ? 'Sin medir' : formatTokens(turn.outputTokens)}
                  </span>
                </p>
                {onInspectTurn && (
                  <Button
                    variant={isSelected ? 'secondary' : 'quiet'}
                    size="sm"
                    aria-pressed={isSelected}
                    onClick={() => onInspectTurn(turn.id)}
                  >
                    <PanelRightOpen className="size-4" aria-hidden="true" />
                    {isSelected ? `Turno ${turn.number} en el inspector` : `Inspeccionar turno ${turn.number}`}
                  </Button>
                )}
              </div>
            </article>
          </li>
        );
      })}

      {isSending && (
        <li
          role="status"
          className="flex items-center gap-2 rounded-md border border-border px-4 py-3 text-caption text-muted-foreground"
        >
          <Loader2 className="size-4 motion-safe:animate-spin text-primary" aria-hidden="true" />
          La Mochila está empacando los recuerdos…
        </li>
      )}

      <li ref={bottomRef} aria-hidden="true" className="h-0" />
    </ol>
  );
}
