import * as React from 'react';
import { GitCompareArrows, Loader2, PanelRightOpen, Scissors, Sparkles, UserRound } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type {
  ApiTokens,
  MemoryChanges,
  MessageCompression,
} from '@/domain/entities/packing.entity';
import {
  PackingTraceAccordion,
  type PackingTraceView,
} from '@/features/chat/components/PackingTraceAccordion';
import { usePrefersReducedMotion } from '@/hooks/use-media-query';
import { formatTokens, plural } from '@/lib/format';
import { cn } from '@/lib/utils';

export interface ChatTurnView {
  readonly id: string;
  readonly number: number;
  readonly question: string;
  readonly answer: string;
  readonly tokens: ApiTokens;
  readonly changes: MemoryChanges;
  readonly compression: MessageCompression | null;
  readonly profileChanged: boolean;
  readonly hasComparison: boolean;
  readonly trace: PackingTraceView;
}

interface ChatMessageListProps {
  turns: readonly ChatTurnView[];
  selectedTurnId?: string | null;
  isSending?: boolean;
  isComparing?: boolean;
  onInspectTurn?: (turnId: string) => void;
  onCompareTurn?: (turnId: string, question: string) => void;
}

export function ChatMessageList({
  turns,
  selectedTurnId = null,
  isSending = false,
  isComparing = false,
  onInspectTurn,
  onCompareTurn,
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
        const hasMemoryChanges = turn.changes.agregados > 0 || turn.changes.actualizados > 0;

        return (
          <li
            key={turn.id}
            className="flex flex-col gap-3 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-1 duration-200"
          >
            <div className="flex justify-end">
              <p className="max-w-[85%] rounded-lg bg-muted px-4 py-3 text-body text-pretty whitespace-pre-wrap">
                <span className="sr-only">Tu mensaje: </span>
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

              {(turn.compression || hasMemoryChanges || turn.profileChanged) && (
                <div className="flex flex-wrap gap-2">
                  {turn.compression && (
                    <Badge variant="in" className="gap-1">
                      <Scissors className="size-3.5" aria-hidden="true" />
                      Comprimido: {turn.compression.elegidas}/{turn.compression.frases} frases (−
                      {turn.compression.ahorro}%)
                    </Badge>
                  )}
                  {hasMemoryChanges && (
                    <Badge variant="pinned" className="gap-1">
                      <Sparkles className="size-3.5" aria-hidden="true" />
                      {turn.changes.agregados > 0 &&
                        `+${plural(turn.changes.agregados, 'hecho', 'hechos')}`}
                      {turn.changes.agregados > 0 && turn.changes.actualizados > 0 && ' · '}
                      {turn.changes.actualizados > 0 &&
                        `${plural(turn.changes.actualizados, 'actualizado', 'actualizados')}`}
                    </Badge>
                  )}
                  {turn.profileChanged && (
                    <Badge variant="muted" className="gap-1">
                      <UserRound className="size-3.5" aria-hidden="true" />
                      Perfil adaptado
                    </Badge>
                  )}
                </div>
              )}

              <p className="text-body text-pretty whitespace-pre-wrap">{turn.answer}</p>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                <p className="text-caption text-muted-foreground tabular">
                  Entrada:{' '}
                  <span className="font-semibold text-foreground">
                    {formatTokens(turn.tokens.entrada)}
                  </span>
                  {' · '}
                  Salida:{' '}
                  <span className="font-semibold text-foreground">
                    {formatTokens(turn.tokens.salida)}
                  </span>
                  {turn.tokens.razonamiento > 0 && (
                    <>
                      {' · '}
                      Razonamiento:{' '}
                      <span className="font-semibold text-foreground">
                        {formatTokens(turn.tokens.razonamiento)}
                      </span>
                    </>
                  )}
                </p>

                <div className="flex flex-wrap items-center gap-1">
                  {onCompareTurn && (
                    <Button
                      variant="quiet"
                      size="sm"
                      disabled={isComparing}
                      onClick={() => onCompareTurn(turn.id, turn.question)}
                    >
                      <GitCompareArrows className="size-4" aria-hidden="true" />
                      {turn.hasComparison ? 'Ver comparación' : 'Comparar'}
                    </Button>
                  )}
                  {onInspectTurn && (
                    <Button
                      variant={isSelected ? 'secondary' : 'quiet'}
                      size="sm"
                      aria-pressed={isSelected}
                      onClick={() => onInspectTurn(turn.id)}
                    >
                      <PanelRightOpen className="size-4" aria-hidden="true" />
                      {isSelected
                        ? `Turno ${turn.number} en el inspector`
                        : `Inspeccionar turno ${turn.number}`}
                    </Button>
                  )}
                </div>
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
          MEMO está eligiendo las notas relevantes y consultando a Gemini…
        </li>
      )}

      <li ref={bottomRef} aria-hidden="true" className="h-0" />
    </ol>
  );
}
