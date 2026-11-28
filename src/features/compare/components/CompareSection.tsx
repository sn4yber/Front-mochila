import * as React from 'react';
import { GitCompareArrows, Loader2 } from 'lucide-react';

import type { ChatTurn } from '@/application/dto/chat-turn.dto';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import type { BackendComparison } from '@/domain/entities/packing.entity';
import { ComparisonView } from '@/features/compare/components/ComparisonView';
import { SectionHeader } from '@/features/workspace/components/SectionHeader';
import { MAX_CHAT_CHARS } from '@/hooks/use-mochila';

interface CompareSectionProps {
  titleId: string;
  selectedTurn: ChatTurn | null;
  comparison: BackendComparison | null;
  isReady: boolean;
  isComparing: boolean;
  onOpenMenu: () => void;
  onRunCompare: (message: string, attachToTurnId?: string) => Promise<void>;
  onGoToChat: () => void;
}

/** Comparador real (POST /api/comparar): ejecuta Sin Mochila vs Con Mochila bajo demanda en Gemini. */
export function CompareSection({
  titleId,
  selectedTurn,
  comparison,
  isReady,
  isComparing,
  onOpenMenu,
  onRunCompare,
  onGoToChat,
}: CompareSectionProps) {
  const [prompt, setPrompt] = React.useState(selectedTurn?.question ?? '');

  React.useEffect(() => {
    if (selectedTurn && !prompt.trim()) {
      setPrompt(selectedTurn.question);
    }
  }, [selectedTurn, prompt]);

  const trimmed = prompt.trim();
  const canSubmit = isReady && !isComparing && trimmed.length > 0 && trimmed.length <= MAX_CHAT_CHARS;

  const handleSubmit = (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) return;
    const attachId =
      selectedTurn && selectedTurn.question.trim() === trimmed ? selectedTurn.id : undefined;
    void onRunCompare(trimmed, attachId);
  };

  return (
    <section
      aria-labelledby={titleId}
      className="flex h-full min-h-0 min-w-0 flex-1 flex-col bg-background"
    >
      <SectionHeader
        title="Comparador real"
        titleId={titleId}
        subtitle="Sin Mochila frente a Con Mochila usando respuestas y tokens reales de Gemini"
        onOpenMenu={onOpenMenu}
      />

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-6 sm:px-6">
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <label htmlFor="comparar-mensaje" className="text-body font-semibold">
                Pregunta para comparar en Gemini
              </label>
              <span className="text-caption text-muted-foreground tabular">
                {prompt.length.toLocaleString('es-MX')} / {MAX_CHAT_CHARS.toLocaleString('es-MX')}
              </span>
            </div>

            <Textarea
              id="comparar-mensaje"
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              placeholder="Escribe una pregunta para enviarla con todas las memorias y con la selección de MOCHILA…"
              rows={3}
              disabled={!isReady || isComparing}
              maxLength={MAX_CHAT_CHARS}
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-caption text-muted-foreground">
                Ejecuta <code>POST /api/comparar</code> bajo demanda (realiza 2 llamadas a Gemini:
                sin Mochila y con Mochila).
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {selectedTurn && selectedTurn.question !== prompt && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isComparing}
                    onClick={() => setPrompt(selectedTurn.question)}
                  >
                    Usar pregunta del turno {selectedTurn.number}
                  </Button>
                )}
                <Button type="submit" disabled={!canSubmit}>
                  {isComparing ? (
                    <>
                      <Loader2 className="size-4 motion-safe:animate-spin" aria-hidden="true" />
                      Comparando en Gemini…
                    </>
                  ) : (
                    <>
                      <GitCompareArrows className="size-4" aria-hidden="true" />
                      Comparar ahora
                    </>
                  )}
                </Button>
              </div>
            </div>
          </form>

          {comparison ? (
            <ComparisonView comparison={comparison} headingLevel="h2" />
          ) : (
            <div className="flex max-w-prose flex-col items-start gap-3 rounded-lg border border-dashed border-border p-6">
              <GitCompareArrows className="size-6 text-muted-foreground" aria-hidden="true" />
              <h2 className="text-title font-semibold">Todavía no has ejecutado una comparación</h2>
              <p className="text-body text-muted-foreground">
                Conversa primero en el chat para que el agente guarde algunos recuerdos reales, y
                luego pulsa «Comparar ahora» para ver el ahorro real de tokens de entrada en Gemini.
              </p>
              <Button variant="outline" onClick={onGoToChat}>
                Ir al chat
              </Button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
