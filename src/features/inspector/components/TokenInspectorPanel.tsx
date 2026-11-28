import { Backpack, GitCompareArrows, Loader2, Network, PackageX } from 'lucide-react';

import type { ChatTurn } from '@/application/dto/chat-turn.dto';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Memory } from '@/domain/entities/memory.entity';
import { ComparisonView } from '@/features/compare/components/ComparisonView';
import { DiscardedTab } from '@/features/inspector/components/DiscardedTab';
import { GraphTab } from '@/features/inspector/components/GraphTab';
import { PackedTab } from '@/features/inspector/components/PackedTab';
import { cn } from '@/lib/utils';

export type InspectorTab = 'packed' | 'discarded' | 'compare' | 'graph';

interface TokenInspectorPanelProps {
  turn: ChatTurn | null;
  allMemories: readonly Memory[];
  tab: InspectorTab;
  isComparing: boolean;
  mutatingMemoryId?: string | null;
  onTabChange: (tab: InspectorTab) => void;
  onTogglePin: (id: string) => void;
  onArchive: (id: string) => void;
  onRestore: (id: string) => void;
  onCompareTurn: (turnId: string, question: string) => void;
  /** Espacio para el botón de cierre cuando el panel flota encima. */
  reserveCloseSpace?: boolean;
  className?: string;
}

/** Inspector de la Mochila: Mochila, Fuera, Comparar y Grafo del turno activo. */
export function TokenInspectorPanel({
  turn,
  allMemories,
  tab,
  isComparing,
  mutatingMemoryId = null,
  onTabChange,
  onTogglePin,
  onArchive,
  onRestore,
  onCompareTurn,
  reserveCloseSpace = false,
  className,
}: TokenInspectorPanelProps) {
  const graphMemories =
    turn && turn.packing.memories.length >= 2 ? turn.packing.memories : allMemories;

  return (
    <aside
      aria-labelledby="inspector-titulo"
      className={cn('flex h-full min-h-0 w-full flex-col bg-background', className)}
    >
      <div
        className={cn(
          'flex min-h-16 shrink-0 items-center gap-3 border-b border-border px-4 py-2',
          reserveCloseSpace && 'pr-14',
        )}
      >
        <div className="min-w-0 flex-1">
          <h2 id="inspector-titulo" className="truncate text-body font-semibold">
            Inspector
          </h2>
          {turn && <p className="text-caption text-muted-foreground">Turno {turn.number}</p>}
        </div>
      </div>

      {!turn ? (
        <div className="flex flex-col gap-2 p-6">
          <Backpack className="size-6 text-muted-foreground" aria-hidden="true" />
          <p className="text-body font-semibold">Todavía no hay nada empacado</p>
          <p className="text-caption text-muted-foreground">
            Envía un mensaje en el chat. Aquí verás los tokens reales de Gemini, qué recuerdos
            entraron, cuáles quedaron fuera y su grafo.
          </p>
        </div>
      ) : (
        <Tabs
          value={tab}
          onValueChange={(value) => onTabChange(value as InspectorTab)}
          className="flex min-h-0 flex-1 flex-col gap-0"
        >
          <TabsList
            aria-label="Vistas del inspector"
            className="shrink-0 border-b border-border px-3 py-2"
          >
            <TabsTrigger value="packed">
              <Backpack aria-hidden="true" />
              Mochila
            </TabsTrigger>
            <TabsTrigger value="discarded">
              <PackageX aria-hidden="true" />
              Fuera
            </TabsTrigger>
            <TabsTrigger value="compare">
              <GitCompareArrows aria-hidden="true" />
              Comparar
            </TabsTrigger>
            <TabsTrigger value="graph">
              <Network aria-hidden="true" />
              Grafo
            </TabsTrigger>
          </TabsList>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <TabsContent value="packed" className="mt-0">
              <PackedTab
                packing={turn.packing}
                tokens={turn.tokens}
                mutatingMemoryId={mutatingMemoryId}
                onTogglePin={onTogglePin}
                onArchive={onArchive}
                onRestore={onRestore}
              />
            </TabsContent>

            <TabsContent value="discarded" className="mt-0">
              <DiscardedTab
                packing={turn.packing}
                mutatingMemoryId={mutatingMemoryId}
                onTogglePin={onTogglePin}
                onRestore={onRestore}
              />
            </TabsContent>

            <TabsContent value="compare" className="mt-0">
              {turn.comparison ? (
                <ComparisonView comparison={turn.comparison} />
              ) : (
                <div className="flex flex-col items-start gap-3 rounded-lg border border-dashed border-border p-4">
                  <GitCompareArrows className="size-5 text-muted-foreground" aria-hidden="true" />
                  <p className="text-body font-semibold">
                    Comparar este turno (Sin Mochila vs Con Mochila)
                  </p>
                  <p className="text-caption text-muted-foreground">
                    Se ejecuta bajo demanda con <code>POST /api/comparar</code> para no duplicar tu
                    cuota de Gemini en cada mensaje.
                  </p>
                  <Button
                    size="sm"
                    disabled={isComparing}
                    onClick={() => onCompareTurn(turn.id, turn.question)}
                  >
                    {isComparing ? (
                      <>
                        <Loader2 className="size-4 motion-safe:animate-spin" aria-hidden="true" />
                        Comparando…
                      </>
                    ) : (
                      <>
                        <GitCompareArrows className="size-4" aria-hidden="true" />
                        Ejecutar /comparar con Gemini
                      </>
                    )}
                  </Button>
                </div>
              )}
            </TabsContent>

            <TabsContent value="graph" className="mt-0">
              <GraphTab memories={graphMemories} />
            </TabsContent>
          </div>
        </Tabs>
      )}
    </aside>
  );
}
