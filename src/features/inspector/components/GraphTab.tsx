import * as React from 'react';
import { Maximize2 } from 'lucide-react';

import { SampleStamp } from '@/components/common/SampleStamp';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import type { Corpus } from '@/domain/entities/corpus.entity';
import { REASON_LABEL, STATUS_LABEL, reasonKind, type Memory } from '@/domain/entities/memory.entity';
import {
  GraphLegend,
  MemoryGraph,
  communityNumbers,
} from '@/features/inspector/components/MemoryGraph';
import { formatTokens } from '@/lib/format';
import { cn } from '@/lib/utils';

interface GraphTabProps {
  corpus: Corpus;
  memories: readonly Memory[];
  isExample: boolean;
}

function GraphDetail({ memory, community }: { memory: Memory | null; community: number | null }) {
  if (!memory) {
    return (
      <p className="text-caption text-muted-foreground">
        Elige un nodo para ver su detalle. Con teclado: Tab para entrar al grafo, flechas para
        recorrerlo y Enter para elegir.
      </p>
    );
  }
  return (
    <div aria-live="polite" className="flex flex-col gap-3">
      <div>
        <p className="text-caption text-muted-foreground">Recuerdo {memory.id}</p>
        <p className="text-body font-semibold text-pretty">{memory.text}</p>
      </div>
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-caption">
        <dt className="text-muted-foreground">Estado</dt>
        <dd
          className={cn(
            'font-semibold',
            memory.status === 'in' && 'text-state-in',
            memory.status === 'out' && 'text-state-out',
            memory.status === 'archived' && 'text-state-archived',
          )}
        >
          {STATUS_LABEL[memory.status]}
        </dd>
        <dt className="text-muted-foreground">Motivo</dt>
        <dd>{REASON_LABEL[reasonKind(memory.reason)]}</dd>
        <dt className="text-muted-foreground">Razón</dt>
        <dd>{memory.reason}</dd>
        <dt className="text-muted-foreground">Tokens</dt>
        <dd className="tabular">{formatTokens(memory.tokens)}</dd>
        <dt className="text-muted-foreground">BM25 · Puesto</dt>
        <dd className="tabular">
          {memory.bm25.toFixed(2)} · {memory.rank}
        </dd>
        <dt className="text-muted-foreground">Grupo</dt>
        <dd className="tabular">{community === null ? 'Sin grupo: no se parece a otro recuerdo' : community}</dd>
        <dt className="text-muted-foreground">Fijado</dt>
        <dd>{memory.pinned ? 'Sí, está en el Pasaporte' : 'No'}</dd>
        <dt className="text-muted-foreground">Fuente</dt>
        <dd>{memory.source}</dd>
      </dl>
    </div>
  );
}

/** Pestaña Grafo: vista previa que abre el grafo grande en un diálogo. */
export function GraphTab({ corpus, memories, isExample }: GraphTabProps) {
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const selected = memories.find((memory) => memory.id === selectedId) ?? null;
  const numbers = React.useMemo(() => communityNumbers(corpus.nodes), [corpus.nodes]);
  const rawCommunity = corpus.nodes.find((node) => node.id === selectedId)?.community;
  const community = rawCommunity === undefined ? null : (numbers.get(rawCommunity) ?? null);

  return (
    <div className="flex flex-col gap-4">
      <Dialog>
        <DialogTrigger asChild>
          <button
            type="button"
            className="group relative cursor-pointer overflow-hidden rounded-lg border border-border bg-card transition-colors duration-150 ease-standard hover:border-primary"
          >
            <MemoryGraph nodes={corpus.nodes} edges={corpus.edges} memories={memories} interactive={false} />
            <span className="absolute right-2 bottom-2 inline-flex min-h-11 items-center gap-2 rounded-md border border-border bg-background px-3 text-caption font-semibold text-primary">
              <Maximize2 className="size-4" aria-hidden="true" />
              Abrir el grafo
            </span>
          </button>
        </DialogTrigger>
        <DialogContent
          closeLabel="Cerrar el grafo"
          className="h-[calc(100dvh-2rem)] max-w-[calc(100%-2rem)] grid-rows-[auto_minmax(0,1fr)] sm:max-w-6xl"
        >
          <DialogHeader>
            <div className="flex flex-wrap items-center gap-3">
              <DialogTitle>Grafo de recuerdos</DialogTitle>
              {isExample && <SampleStamp />}
            </div>
            <DialogDescription>
              Cada nodo es un recuerdo; su tamaño, la importancia. Las líneas unen recuerdos parecidos.
              Las aristas y posiciones son de ejemplo: el contrato del backend todavía no las incluye.
            </DialogDescription>
          </DialogHeader>
          <div className="grid min-h-0 grid-cols-1 gap-6 overflow-y-auto lg:grid-cols-[minmax(0,1fr)_18rem]">
            <div className="flex min-w-0 flex-col gap-3">
              <div className="rounded-lg border border-border bg-card">
                <MemoryGraph
                  nodes={corpus.nodes}
                  edges={corpus.edges}
                  memories={memories}
                  selectedId={selectedId}
                  onSelect={setSelectedId}
                />
              </div>
              <GraphLegend />
            </div>
            <aside aria-label="Detalle del recuerdo" className="rounded-lg border border-border p-4">
              <GraphDetail memory={selected} community={community} />
            </aside>
          </div>
        </DialogContent>
      </Dialog>
      <GraphLegend />
      <p className="text-caption text-muted-foreground">
        Toca la vista previa para abrir el grafo y ver el detalle de cada recuerdo.
      </p>
    </div>
  );
}
