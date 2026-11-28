import type { PackingResult } from '@/domain/entities/packing.entity';
import { summarizePacking } from '@/application/use-cases/packing-trace.use-case';

/**
 * Respuesta mientras no hay modelo conectado: lo dice claro y resume qué empacó la Mochila.
 * No inventa una respuesta a la pregunta.
 */
export function answerWithoutModel(result: PackingResult): string {
  const summary = summarizePacking(result);
  const inIds = result.memories.filter((memory) => memory.status === 'in').map((memory) => memory.id);
  const left = summary.outCount;

  const lines = [
    'Todavía no hay un modelo conectado, así que no genero una respuesta.',
    `Esto es lo que la Mochila le daría como contexto: ${summary.inCount} ${summary.inCount === 1 ? 'recuerdo' : 'recuerdos'} (${inIds.join(', ') || 'ninguno'}), ${result.usedTokens} de ${result.budget} tokens.`,
    `Quedaron fuera ${left} ${left === 1 ? 'recuerdo' : 'recuerdos'} y ${summary.archivedCount} ${summary.archivedCount === 1 ? 'sigue archivado' : 'siguen archivados'} en el Armario.`,
  ];
  return lines.join('\n');
}
