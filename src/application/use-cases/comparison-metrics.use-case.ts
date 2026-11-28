import type { BackendComparison } from '@/domain/entities/packing.entity';

export interface RealComparisonMetrics {
  readonly withoutInput: number;
  readonly withInput: number;
  readonly savedInput: number;
  readonly savedInputPercent: number;
  readonly withoutOutput: number;
  readonly withOutput: number;
  readonly withoutTotal: number;
  readonly withTotal: number;
  readonly savedTotal: number;
  readonly savedTotalPercent: number;
}

export function computeRealComparisonMetrics(comparison: BackendComparison): RealComparisonMetrics {
  const withoutInput = comparison.sinMochila.tokens.entrada;
  const withInput = comparison.conMochila.tokens.entrada;
  const savedInput = withoutInput - withInput;
  const savedInputPercent =
    withoutInput > 0 ? Math.round((savedInput / withoutInput) * 100) : comparison.ahorroEntrada;

  const withoutOutput = comparison.sinMochila.tokens.salida;
  const withOutput = comparison.conMochila.tokens.salida;

  const withoutTotal = comparison.sinMochila.tokens.total;
  const withTotal = comparison.conMochila.tokens.total;
  const savedTotal = withoutTotal - withTotal;
  const savedTotalPercent = withoutTotal > 0 ? Math.round((savedTotal / withoutTotal) * 100) : 0;

  return {
    withoutInput,
    withInput,
    savedInput,
    savedInputPercent: savedInputPercent === 0 ? 0 : savedInputPercent,
    withoutOutput,
    withOutput,
    withoutTotal,
    withTotal,
    savedTotal,
    savedTotalPercent: savedTotalPercent === 0 ? 0 : savedTotalPercent,
  };
}
