import { reasonKind } from '@/domain/entities/memory.entity';
import type { PackingResult } from '@/domain/entities/packing.entity';

export interface PackingTraceStep {
  readonly id: 'score' | 'passport' | 'budget' | 'discard' | 'archive';
  readonly label: string;
  readonly detail: string;
  readonly metric: string;
}

export interface PackingSummary {
  readonly inCount: number;
  readonly outCount: number;
  readonly archivedCount: number;
  readonly pinnedCount: number;
  readonly duplicateCount: number;
  readonly noiseCount: number;
  readonly budgetCount: number;
}

export function summarizePacking(result: PackingResult): PackingSummary {
  let inCount = 0;
  let outCount = 0;
  let archivedCount = 0;
  let pinnedCount = 0;
  let duplicateCount = 0;
  let noiseCount = 0;
  let budgetCount = 0;

  for (const memory of result.memories) {
    if (memory.status === 'in') inCount += 1;
    if (memory.status === 'out') outCount += 1;
    if (memory.status === 'archived') archivedCount += 1;
    if (memory.pinned && memory.status === 'in') pinnedCount += 1;
    const kind = reasonKind(memory.reason);
    if (kind === 'duplicate') duplicateCount += 1;
    if (kind === 'noise') noiseCount += 1;
    if (kind === 'budget') budgetCount += 1;
  }

  return { inCount, outCount, archivedCount, pinnedCount, duplicateCount, noiseCount, budgetCount };
}

function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

/** Traza de 5 pasos que explica cómo empacó la Mochila. */
export function buildPackingTrace(result: PackingResult): PackingTraceStep[] {
  const summary = summarizePacking(result);
  const scoredCount = result.memories.length - summary.archivedCount;

  return [
    {
      id: 'score',
      label: 'Puntuar',
      detail: 'Calcula qué tanto responde cada recuerdo a la pregunta.',
      metric: plural(scoredCount, 'recuerdo', 'recuerdos'),
    },
    {
      id: 'passport',
      label: 'Proteger el Pasaporte',
      detail: 'Los fijados entran siempre, quepan o no.',
      metric: `${plural(summary.pinnedCount, 'fijado', 'fijados')} · ${result.pinnedTokens} tokens`,
    },
    {
      id: 'budget',
      label: 'Empacar bajo presupuesto',
      detail: 'Entra lo que más sirve hasta llenar el presupuesto.',
      metric: `${result.usedTokens} / ${result.budget} tokens`,
    },
    {
      id: 'discard',
      label: 'Dejar fuera repetidos y ruido',
      detail: 'Lo duplicado, lo irrelevante y lo que no cabe se queda fuera.',
      metric: `${plural(summary.duplicateCount, 'repetido', 'repetidos')} · ${summary.noiseCount} de ruido · ${summary.budgetCount} sin espacio`,
    },
    {
      id: 'archive',
      label: 'Archivar sin borrar',
      detail: 'Lo archivado vive en el Armario y se puede restaurar.',
      metric: plural(summary.archivedCount, 'archivado', 'archivados'),
    },
  ];
}
