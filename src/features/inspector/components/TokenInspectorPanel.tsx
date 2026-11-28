import { Backpack, GitCompareArrows, Network, PackageX } from 'lucide-react';

import type { ChatTurn } from '@/application/dto/chat-turn.dto';
import { RealDataNotice } from '@/components/common/RealDataNotice';
import { SampleStamp } from '@/components/common/SampleStamp';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Corpus } from '@/domain/entities/corpus.entity';
import { ComparisonView } from '@/features/compare/components/ComparisonView';
import { DiscardedTab } from '@/features/inspector/components/DiscardedTab';
import { GraphTab } from '@/features/inspector/components/GraphTab';
import { PackedTab } from '@/features/inspector/components/PackedTab';
import { cn } from '@/lib/utils';

export type InspectorTab = 'packed' | 'discarded' | 'compare' | 'graph';

interface TokenInspectorPanelProps {
  turn: ChatTurn | null;
  corpus: Corpus | null;
  isExample: boolean;
  /** Datos reales sin núcleo conectado: no se muestra ningún número. */
  showRealNotice: boolean;
  userReference?: readonly string[];
  tab: InspectorTab;
  onTabChange: (tab: InspectorTab) => void;
  onTogglePin: (id: string, pinned: boolean) => void;
  onSetReference: (turnId: string, ids: readonly string[]) => void;
  onUseExample: () => void;
  /** Espacio para el botón de cierre cuando el panel flota encima. */
  reserveCloseSpace?: boolean;
  className?: string;
}

/** Inspector de la Mochila: Mochila, Fuera, Top-K y Grafo del turno activo. */
export function TokenInspectorPanel({
  turn,
  corpus,
  isExample,
  showRealNotice,
  userReference,
  tab,
  onTabChange,
  onTogglePin,
  onSetReference,
  onUseExample,
  reserveCloseSpace = false,
  className,
}: TokenInspectorPanelProps) {
  return (
    <aside
      aria-labelledby="inspector-titulo"
      className={cn('flex h-full min-h-0 w-full flex-col bg-background', className)}
    >
      <div
        className={cn(
          'flex min-h-16 shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-b border-border px-4 py-2',
          reserveCloseSpace && 'pr-14',
        )}
      >
        <h2 id="inspector-titulo" className="text-body font-semibold">
          Inspector de la Mochila
        </h2>
        {turn && !showRealNotice && (
          <span className="text-caption text-muted-foreground">Turno {turn.number}</span>
        )}
        {isExample && !showRealNotice && <SampleStamp className="ml-auto" />}
      </div>

      {showRealNotice ? (
        <div className="p-4">
          <RealDataNotice onUseExample={onUseExample} />
        </div>
      ) : !turn || !corpus ? (
        <div className="flex flex-col gap-2 p-6">
          <Backpack className="size-6 text-muted-foreground" aria-hidden="true" />
          <p className="text-body font-semibold">Todavía no hay nada empacado</p>
          <p className="text-caption text-muted-foreground">
            Haz una pregunta en el chat o toca un escenario. Aquí verás qué recuerdos entraron, cuáles
            quedaron fuera y por qué.
          </p>
        </div>
      ) : (
        <Tabs
          value={tab}
          onValueChange={(value) => onTabChange(value as InspectorTab)}
          className="flex min-h-0 flex-1 flex-col gap-0"
        >
          <TabsList aria-label="Vistas del inspector" className="shrink-0 px-2">
            <TabsTrigger value="packed">
              <Backpack aria-hidden="true" className="hidden min-[400px]:block" />
              Mochila
            </TabsTrigger>
            <TabsTrigger value="discarded">
              <PackageX aria-hidden="true" className="hidden min-[400px]:block" />
              Fuera
            </TabsTrigger>
            <TabsTrigger value="compare">
              <GitCompareArrows aria-hidden="true" className="hidden min-[400px]:block" />
              Top-K
            </TabsTrigger>
            <TabsTrigger value="graph">
              <Network aria-hidden="true" className="hidden min-[400px]:block" />
              Grafo
            </TabsTrigger>
          </TabsList>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <TabsContent value="packed" className="mt-0">
              <PackedTab packing={turn.packing} outputTokens={turn.outputTokens} onTogglePin={onTogglePin} />
            </TabsContent>
            <TabsContent value="discarded" className="mt-0">
              <DiscardedTab packing={turn.packing} />
            </TabsContent>
            <TabsContent value="compare" className="mt-0">
              <ComparisonView
                turn={turn}
                memories={turn.packing.memories}
                userReference={userReference}
                onSetReference={(ids) => onSetReference(turn.id, ids)}
              />
            </TabsContent>
            <TabsContent value="graph" className="mt-0">
              <GraphTab corpus={corpus} memories={turn.packing.memories} isExample={isExample} />
            </TabsContent>
          </div>
        </Tabs>
      )}
    </aside>
  );
}
