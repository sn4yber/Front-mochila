import * as React from 'react';

import { groupDiscards, totalDiscardedTokens } from '@/application/use-cases/discard-groups.use-case';
import { REASON_LABEL } from '@/domain/entities/memory.entity';
import type { PackingResult } from '@/domain/entities/packing.entity';
import { MemoryRow } from '@/features/inspector/components/MemoryRow';
import { formatTokens, plural } from '@/lib/format';

interface DiscardedTabProps {
  packing: PackingResult;
  mutatingMemoryId?: string | null;
  onTogglePin: (id: string) => void;
  onRestore: (id: string) => void;
}

/** Pestaña Fuera: lo que no entró, agrupado por motivo, con tokens evitados y acciones. */
export function DiscardedTab({
  packing,
  mutatingMemoryId = null,
  onTogglePin,
  onRestore,
}: DiscardedTabProps) {
  const groups = React.useMemo(() => groupDiscards(packing.memories), [packing.memories]);
  const total = totalDiscardedTokens(groups);

  if (groups.length === 0) {
    return (
      <p className="rounded-md border border-dashed border-border p-4 text-caption text-muted-foreground">
        No quedó ningún recuerdo fuera en este turno.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <p className="text-body">
        <span className="text-heading font-semibold tabular">~{formatTokens(total)}</span>
        <span className="block text-caption text-muted-foreground">
          de memoria no entraron al contexto de esta respuesta
        </span>
      </p>
      {groups.map((group) => (
        <section
          key={group.kind}
          aria-labelledby={`fuera-${group.kind}`}
          className="flex flex-col gap-1"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 border-b border-border pb-2">
            <h3 id={`fuera-${group.kind}`} className="text-body font-semibold">
              {REASON_LABEL[group.kind]}
            </h3>
            <p className="text-caption text-muted-foreground tabular">
              {plural(group.count, 'recuerdo', 'recuerdos')} · ~{formatTokens(group.savedTokens)}{' '}
              evitados
            </p>
          </div>
          <ul>
            {group.memories.map((memory) => (
              <MemoryRow
                key={memory.id}
                memory={memory}
                weightBase={packing.budget}
                showScores={false}
                disabled={mutatingMemoryId === memory.id}
                onTogglePin={onTogglePin}
                onRestore={onRestore}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
