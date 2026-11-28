import { reasonKind, type Memory, type ReasonKind } from '@/domain/entities/memory.entity';

export interface DiscardGroup {
  readonly kind: ReasonKind;
  readonly memories: readonly Memory[];
  readonly count: number;
  /** Tokens que no entraron al contexto por este motivo. */
  readonly savedTokens: number;
}

const ORDER: readonly ReasonKind[] = ['duplicate', 'noise', 'budget', 'archived', 'other'];

/** Agrupa lo que quedó fuera (fuera y archivado) por motivo, con la cuenta y los tokens ahorrados. */
export function groupDiscards(memories: readonly Memory[]): DiscardGroup[] {
  const groups = new Map<ReasonKind, Memory[]>();
  for (const memory of memories) {
    if (memory.status === 'in') continue;
    const kind = reasonKind(memory.reason);
    const list = groups.get(kind) ?? [];
    list.push(memory);
    groups.set(kind, list);
  }

  return [...groups.entries()]
    .sort(([a], [b]) => ORDER.indexOf(a) - ORDER.indexOf(b))
    .map(([kind, list]) => ({
      kind,
      memories: list,
      count: list.length,
      savedTokens: list.reduce((total, memory) => total + memory.tokens, 0),
    }));
}

export function totalDiscardedTokens(groups: readonly DiscardGroup[]): number {
  return groups.reduce((total, group) => total + group.savedTokens, 0);
}
