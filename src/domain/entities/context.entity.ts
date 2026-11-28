import type { ApiTokens } from '@/domain/entities/packing.entity';

export interface CompressedSentence {
  readonly i: number;
  readonly texto: string;
  readonly tokens: number;
  /** Importancia global (TextRank, 0 a 1). */
  readonly global: number;
  /** Relevancia local contra la pregunta (BM25, 0 a 1). */
  readonly local: number;
  readonly puntaje: number;
  readonly elegida: boolean;
}

export interface ContextCompressionRequest {
  readonly texto: string;
  readonly pregunta?: string;
  readonly presupuesto?: number;
}

export interface ContextQuestionRequest {
  readonly texto: string;
  readonly pregunta: string;
  readonly presupuesto?: number;
}

export interface ContextCompressionResult {
  readonly contexto: string;
  readonly frases: readonly CompressedSentence[];
  readonly tokensOriginal: number;
  readonly tokensComprimido: number;
  readonly ahorro: number;
}

export interface ContextLlmReply {
  readonly texto: string;
  readonly tokens: ApiTokens;
}

export interface ContextQuestionComparison extends ContextCompressionResult {
  readonly completo: ContextLlmReply;
  readonly comprimido: ContextLlmReply;
  readonly ahorroEntrada: number;
}
