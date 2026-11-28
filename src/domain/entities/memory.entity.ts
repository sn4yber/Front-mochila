/**
 * Contrato congelado de un recuerdo. No agregar ni quitar campos sin acordarlo
 * con el backend (Jorman y Santiago).
 */
export type MemoryStatus = 'in' | 'out' | 'archived';

export interface Memory {
  readonly id: string;
  readonly text: string;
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

/**
 * Clasificación del motivo según el prefijo de `reason`.
 * "Seleccionado:" es una extensión propuesta: falta acordarla con el backend.
 */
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
