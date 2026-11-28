import { GitCompareArrows } from 'lucide-react';

import type { ChatTurn } from '@/application/dto/chat-turn.dto';
import { RealDataNotice } from '@/components/common/RealDataNotice';
import { SampleStamp } from '@/components/common/SampleStamp';
import { Button } from '@/components/ui/button';
import { ComparisonView } from '@/features/compare/components/ComparisonView';
import { SectionHeader } from '@/features/workspace/components/SectionHeader';

interface CompareSectionProps {
  titleId: string;
  turn: ChatTurn | null;
  isExample: boolean;
  showRealNotice: boolean;
  userReference?: readonly string[];
  onOpenMenu: () => void;
  onSetReference: (turnId: string, ids: readonly string[]) => void;
  onGoToChat: () => void;
  onUseExample: () => void;
}

/** Top-K contra Mochila a pantalla completa, para el turno activo. */
export function CompareSection({
  titleId,
  turn,
  isExample,
  showRealNotice,
  userReference,
  onOpenMenu,
  onSetReference,
  onGoToChat,
  onUseExample,
}: CompareSectionProps) {
  return (
    <section aria-labelledby={titleId} className="flex h-full min-h-0 min-w-0 flex-1 flex-col bg-background">
      <SectionHeader
        title="Top-K contra Mochila"
        titleId={titleId}
        subtitle="Misma pregunta, mismos recuerdos, otra forma de elegir"
        onOpenMenu={onOpenMenu}
        actions={isExample && !showRealNotice ? <SampleStamp className="hidden min-h-11 px-3 sm:inline-flex" /> : undefined}
      />
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6">
          {showRealNotice ? (
            <RealDataNotice onUseExample={onUseExample} />
          ) : turn ? (
            <>
              {isExample && <SampleStamp className="mb-4 sm:hidden" />}
              <ComparisonView
                turn={turn}
                memories={turn.packing.memories}
                userReference={userReference}
                onSetReference={(ids) => onSetReference(turn.id, ids)}
                headingLevel="h2"
              />
            </>
          ) : (
            <div className="flex max-w-prose flex-col items-start gap-3 rounded-lg border border-dashed border-border p-6">
              <GitCompareArrows className="size-6 text-muted-foreground" aria-hidden="true" />
              <h2 className="text-title font-semibold">Aún no hay una pregunta para comparar</h2>
              <p className="text-body text-muted-foreground">
                Haz una pregunta en el chat. Aquí verás cuántos tokens usa Top-K y cuántos la Mochila,
                y cuál de los dos trae los recuerdos que responden.
              </p>
              <Button onClick={onGoToChat}>Ir al chat</Button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
