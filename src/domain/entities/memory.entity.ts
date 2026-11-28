export type MemoryStatus = 'in' | 'out' | 'archived';

export interface Memory {
  readonly id: string;
  readonly text: string;
  /** Claves de búsqueda generadas por el backend o fuente del recuerdo. */
  readonly source: string;
  /** Fecha ISO 8601. */
  readonly timestamp: string;
  readonly tokens: number;
  readonly pinned: boolean;
  readonly bm25: number;
  readonly rank: number;
  readonly status: MemoryStatus;
  readonly reason: string;
}

export type ReasonKind =
  | 'pinned'
  | 'selected'
  | 'duplicate'
  | 'budget'
  | 'noise'
  | 'archived'
  | 'other';

const REASON_PREFIXES: ReadonlyArray<readonly [string, ReasonKind]> = [
  ['Fijado:', 'pinned'],
  ['Seleccionado:', 'selected'],
  ['Repite a', 'duplicate'],
  ['Bajo presupuesto:', 'budget'],
  ['Ruido:', 'noise'],
  ['Archivado:', 'archived'],
];

export function reasonKind(reason: string): ReasonKind {
  const trimmed = reason.trim();
  for (const [prefix, kind] of REASON_PREFIXES) {
    if (trimmed.startsWith(prefix)) return kind;
  }
  return 'other';
}

export const REASON_LABEL: Readonly<Record<ReasonKind, string>> = {
  pinned: 'Fijado',
  selected: 'Seleccionado',
  duplicate: 'Repetido',
  budget: 'Excede el presupuesto',
  noise: 'Baja relevancia',
  archived: 'Archivado',
  other: 'Otro motivo',
};

export const STATUS_LABEL: Readonly<Record<MemoryStatus, string>> = {
  in: 'En la mochila',
  out: 'Fuera',
  archived: 'Archivado',
};
