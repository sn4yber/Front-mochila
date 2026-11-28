import type { Memory } from '@/domain/entities/memory.entity';

/** Overrides que la persona aplica sobre el corpus: fijar o archivar por id. */
export interface MemoryOverrides {
  readonly pinned: Readonly<Record<string, boolean>>;
  readonly archived: Readonly<Record<string, boolean>>;
}

export const EMPTY_OVERRIDES: MemoryOverrides = { pinned: {}, archived: {} };

export interface PackRequest {
  readonly corpusId: string;
  readonly question: string;
  readonly budget: number;
  readonly overrides: MemoryOverrides;
}

export interface CompareRequest extends PackRequest {
  readonly k: number;
  /** Ids que responden la pregunta, si quien pregunta los marcó. */
  readonly expected?: readonly string[];
}

/** Resultado de un empaque: todos los recuerdos con estado y razón. */
export interface PackingResult {
  readonly question: string;
  readonly budget: number;
  readonly memories: readonly Memory[];
  readonly usedTokens: number;
  readonly pinnedTokens: number;
}

/** Fuente del conteo de tokens. */
export type TokenSource = 'estimado' | 'gemini-countTokens';

export interface TokenMeasure {
  readonly tokens: number;
  readonly source: TokenSource;
}

export interface ComparisonResult {
  readonly question: string;
  readonly k: number;
  readonly budget: number;
  readonly topk: readonly Memory[];
  readonly mochila: readonly Memory[];
  /** Ids esperados. Vacío = sin referencia. */
  readonly expected: readonly string[];
  readonly withoutMochila: TokenMeasure;
  readonly withMochila: TokenMeasure;
}
