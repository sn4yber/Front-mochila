import * as React from 'react';

import { Meter } from '@/components/ui/progress';
import type { MemoryStatus } from '@/domain/entities/memory.entity';
import type { PackingResult } from '@/domain/entities/packing.entity';
import { MemoryRow } from '@/features/inspector/components/MemoryRow';
import { formatNumber, formatTokens } from '@/lib/format';
import { cn } from '@/lib/utils';

type Filter = 'all' | MemoryStatus;

const FILTERS: ReadonlyArray<{ id: Filter; label: string }> = [
  { id: 'all', label: 'Todos' },
  { id: 'in', label: 'En la mochila' },
  { id: 'out', label: 'Fuera' },
  { id: 'archived', label: 'Archivados' },
];

const STATUS_ORDER: Record<MemoryStatus, number> = { in: 0, out: 1, archived: 2 };

interface PackedTabProps {
  packing: PackingResult;
  outputTokens: number | null;
  onTogglePin: (id: string, pinned: boolean) => void;
}

/** Pestaña Mochila: peso usado contra presupuesto, entrada y salida, y cada recuerdo con su razón. */
export function PackedTab({ packing, outputTokens, onTogglePin }: PackedTabProps) {
  const [filter, setFilter] = React.useState<Filter>('all');

  const counts = React.useMemo(() => {
    const result: Record<Filter, number> = { all: packing.memories.length, in: 0, out: 0, archived: 0 };
    for (const memory of packing.memories) result[memory.status] += 1;
    return result;
  }, [packing.memories]);

  const rows = React.useMemo(
    () =>
      packing.memories
        .filter((memory) => filter === 'all' || memory.status === filter)
        .sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || a.rank - b.rank),
    [packing.memories, filter],
  );

  const over = packing.usedTokens > packing.budget;
  const free = packing.budget - packing.usedTokens;

  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="peso-titulo" className="flex flex-col gap-3">
        <h3 id="peso-titulo" className="text-caption font-semibold text-muted-foreground">
          Peso de la mochila
        </h3>
        <p className="text-heading font-semibold tabular" aria-live="polite">
          {formatNumber(packing.usedTokens)}
          <span className="text-body font-normal text-muted-foreground">
            {' '}
            / {formatTokens(packing.budget)}
          </span>
        </p>
        <Meter
          value={packing.usedTokens}
          max={packing.budget}
          pinnedValue={packing.pinnedTokens}
          label="Tokens usados del presupuesto"
          valueText={`${packing.usedTokens} de ${packing.budget} tokens`}
          indicatorClassName={over ? 'bg-state-out' : undefined}
        />
        <p className="text-caption text-muted-foreground">
          <span className="mr-1 inline-block size-3 rounded-sm border border-foreground/40 align-[-1px] stripes-pinned" aria-hidden="true" />
          Fijados: {formatTokens(packing.pinnedTokens)}
          {' · '}
          {over
            ? `Los fijados pasan el presupuesto por ${formatTokens(-free)}`
            : `Libres: ${formatTokens(free)}`}
        </p>
        <dl className="grid grid-cols-2 gap-3">
          <div className="rounded-md border border-border p-3">
            <dt className="text-caption text-muted-foreground">Entrada</dt>
            <dd className="text-title font-semibold tabular">{formatTokens(packing.usedTokens)}</dd>
          </div>
          <div className="rounded-md border border-border p-3">
            <dt className="text-caption text-muted-foreground">Salida</dt>
            <dd className="text-title font-semibold">
              {outputTokens === null ? 'Sin medir' : formatTokens(outputTokens)}
            </dd>
          </div>
        </dl>
        {outputTokens === null && (
          <p className="text-caption text-muted-foreground">
            La salida se mide cuando haya un modelo conectado.
          </p>
        )}
      </section>

      <section aria-labelledby="recuerdos-titulo" className="flex flex-col gap-3">
        <h3 id="recuerdos-titulo" className="text-caption font-semibold text-muted-foreground">
          Recuerdos
        </h3>
        <div role="group" aria-label="Filtrar recuerdos" className="flex flex-wrap gap-2">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
              className={cn(
                'inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md border px-3 text-caption font-semibold transition-colors duration-150 ease-standard',
                filter === item.id
                  ? 'border-primary bg-primary-soft text-primary'
                  : 'border-border text-muted-foreground hover:border-foreground hover:text-foreground',
              )}
            >
              {item.label}
              <span className="tabular">{counts[item.id]}</span>
            </button>
          ))}
        </div>
        {rows.length === 0 ? (
          <p className="rounded-md border border-dashed border-border p-4 text-caption text-muted-foreground">
            No hay recuerdos con este filtro. Elige «Todos» para verlos de nuevo.
          </p>
        ) : (
          <ul>
            {rows.map((memory) => (
              <MemoryRow
                key={memory.id}
                memory={memory}
                weightBase={packing.budget}
                onTogglePin={onTogglePin}
              />
            ))}
          </ul>
        )}
        <p className="text-caption text-muted-foreground">
          En datos de ejemplo, BM25 es la proporción de términos de la pregunta presentes en el
          recuerdo. BM25 real, TextRank y MMR llegan con el núcleo.
        </p>
      </section>
    </div>
  );
}
