import * as React from 'react';
import { Eye, Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  PackingTraceAccordion,
  type PackingTraceView,
} from '@/features/chat/components/PackingTraceAccordion';
import { cn } from '@/lib/utils';

export interface ChatMessageView {
  readonly id: string;
  readonly role: 'user' | 'assistant';
  readonly content: string;
  readonly turnId?: string;
  readonly inputTokens?: number;
  readonly outputTokens?: number;
  readonly trace?: PackingTraceView;
}

interface ChatMessageListProps {
  messages: readonly ChatMessageView[];
  selectedTurnId?: string | null;
  isSending?: boolean;
  onSelectTurn?: (turnId: string) => void;
}

export function ChatMessageList({
  messages,
  selectedTurnId = null,
  isSending = false,
  onSelectTurn,
}: ChatMessageListProps) {
  const bottomRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isSending]);

  return (
    <div className="mx-auto max-w-3xl space-y-5 px-5 py-6">
      {messages.map((message) => {
        if (message.role === 'user') {
          return (
            <div key={message.id} className="flex justify-end">
              <div className="max-w-[82%] rounded-2xl bg-muted px-4 py-3 text-sm leading-relaxed text-foreground whitespace-pre-wrap">
                {message.content}
              </div>
            </div>
          );
        }

        const turnId = message.turnId;
        const isSelectedTurn = turnId !== undefined && selectedTurnId === turnId;

        return (
          <article
            key={message.id}
            className={cn(
              'rounded-2xl border p-4 transition-colors',
              isSelectedTurn
                ? 'border-indigo-200/90 bg-indigo-50/20'
                : 'border-transparent bg-transparent',
            )}
          >
            {message.trace && (
              <PackingTraceAccordion trace={message.trace} defaultOpen={isSelectedTurn} />
            )}

            <div className="text-sm leading-relaxed text-foreground/90 whitespace-pre-wrap">
              {message.content}
            </div>

            {(turnId ||
              message.inputTokens !== undefined ||
              message.outputTokens !== undefined) && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                  {message.inputTokens !== undefined && (
                    <span>
                      Entrada:{' '}
                      <strong className="text-foreground">{message.inputTokens} tok</strong>
                    </span>
                  )}
                  {message.inputTokens !== undefined && message.outputTokens !== undefined && (
                    <span>·</span>
                  )}
                  {message.outputTokens !== undefined && (
                    <span>
                      Salida:{' '}
                      <strong className="text-foreground">{message.outputTokens} tok</strong>
                    </span>
                  )}
                </div>

                {turnId && onSelectTurn && (
                  <Button
                    variant={isSelectedTurn ? 'secondary' : 'ghost'}
                    size="sm"
                    className="h-7 gap-1.5 px-2.5 text-xs"
                    onClick={() => onSelectTurn(turnId)}
                  >
                    <Eye className="size-3.5" />
                    {isSelectedTurn ? 'Turno activo' : 'Inspeccionar turno'}
                  </Button>
                )}
              </div>
            )}
          </article>
        );
      })}

      {isSending && (
        <div className="flex items-center gap-2 rounded-xl border border-border/70 bg-muted/30 px-4 py-3 text-xs text-muted-foreground">
          <Loader2 className="size-3.5 animate-spin text-indigo-600" />
          <span>Empacando memoria y generando respuesta...</span>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
