import type { Memory } from '@/domain/entities/memory.entity';
import type { ComparisonResult } from '@/domain/entities/packing.entity';

export interface ComparisonMetrics {
  readonly withoutTokens: number;
  readonly withTokens: number;
  /** Positivo = Mochila ahorra; negativo = Mochila usa más. */
  readonly savedTokens: number;
  /** Porcentaje entero respecto a "sin Mochila". 0 si no hay base. */
  readonly savedPercent: number;
  readonly hasReference: boolean;
  /** Exactitud de 0 a 1, o null sin referencia. */
  readonly topkAccuracy: number | null;
  readonly mochilaAccuracy: number | null;
  readonly topkMissing: readonly string[];
  readonly mochilaMissing: readonly string[];
}

/** Exactitud = esperados presentes / esperados. null si no hay referencia. */
export function accuracy(
  selected: readonly Pick<Memory, 'id'>[],
  expected: readonly string[],
): number | null {
  if (expected.length === 0) return null;
  const ids = new Set(selected.map((memory) => memory.id));
  const hits = expected.filter((id) => ids.has(id)).length;
  return hits / expected.length;
}

export function missingExpected(
  selected: readonly Pick<Memory, 'id'>[],
  expected: readonly string[],
): string[] {
  const ids = new Set(selected.map((memory) => memory.id));
  return expected.filter((id) => !ids.has(id));
}

export function computeComparisonMetrics(result: ComparisonResult): ComparisonMetrics {
  const withoutTokens = result.withoutMochila.tokens;
  const withTokens = result.withMochila.tokens;
  const savedTokens = withoutTokens - withTokens;
  const savedPercent = withoutTokens > 0 ? Math.round((savedTokens / withoutTokens) * 100) : 0;

  return {
    withoutTokens,
    withTokens,
    savedTokens,
    // Evita "-0" cuando la diferencia es cero.
    savedPercent: savedPercent === 0 ? 0 : savedPercent,
    hasReference: result.expected.length > 0,
    topkAccuracy: accuracy(result.topk, result.expected),
    mochilaAccuracy: accuracy(result.mochila, result.expected),
    topkMissing: missingExpected(result.topk, result.expected),
    mochilaMissing: missingExpected(result.mochila, result.expected),
  };
}
