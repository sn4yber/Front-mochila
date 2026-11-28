import type {
  ContextCompressionRequest,
  ContextCompressionResult,
  ContextQuestionComparison,
  ContextQuestionRequest,
} from '@/domain/entities/context.entity';

/**
 * Puerto segregado para el Compresor de Contexto (TextRank + BM25 + MMR).
 */
export interface ContextCompressorRepository {
  compress(request: ContextCompressionRequest): Promise<ContextCompressionResult>;
  ask(request: ContextQuestionRequest): Promise<ContextQuestionComparison>;
}
