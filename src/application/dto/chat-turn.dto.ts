import type { ComparisonResult, PackingResult } from '@/domain/entities/packing.entity';

/** Un turno del chat: una pregunta con su empaque y su comparación. */
export interface ChatTurn {
  readonly id: string;
  /** Número de turno, desde 1. */
  readonly number: number;
  readonly question: string;
  readonly packing: PackingResult;
  readonly comparison: ComparisonResult;
  /** Tokens de salida del modelo. null = sin medir (no hay modelo conectado). */
  readonly outputTokens: number | null;
}
