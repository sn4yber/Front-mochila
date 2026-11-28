import type { Memory } from '@/domain/entities/memory.entity';

/** Tokens reales devueltos por Gemini (usageMetadata). */
export interface ApiTokens {
  readonly entrada: number;
  readonly salida: number;
  readonly razonamiento: number;
  readonly total: number;
}

/** Cambios aplicados a la memoria tras un turno de POST /api/chat. */
export interface MemoryChanges {
  readonly agregados: number;
  readonly actualizados: number;
  readonly ignorados: number;
}

/** Resumen de compresión automática cuando el mensaje supera ~250 tokens. */
export interface MessageCompression {
  readonly frases: number;
  readonly elegidas: number;
  readonly tokensOriginal: number;
  readonly tokensComprimido: number;
  readonly ahorro: number;
}

/** Resultado de empaquetado de un turno mapeado a la vista de recuerdos. */
export interface PackingResult {
  readonly question: string;
  readonly budget: number;
  readonly memories: readonly Memory[];
  readonly usedTokens: number;
  readonly totalMemoryTokens: number;
  readonly pinnedTokens: number;
}

/** Estado actual devuelto por GET /api/estado. */
export interface AgentState {
  readonly modelo: string;
  readonly presupuesto: number;
  readonly perfil: string;
  readonly memories: readonly Memory[];
}

/** Respuesta completa de un turno de POST /api/chat. */
export interface ChatTurnResult {
  readonly respuesta: string;
  readonly tokens: ApiTokens;
  readonly packing: PackingResult;
  readonly cambios: MemoryChanges;
  readonly compresion: MessageCompression | null;
  readonly perfil: string;
  readonly perfilCambio: boolean;
}

/** Respuesta completa de POST /api/comparar (Sin Mochila vs Con Mochila). */
export interface BackendComparison {
  readonly question: string;
  readonly budget: number;
  readonly sinMochila: {
    readonly respuesta: string;
    readonly tokens: ApiTokens;
  };
  readonly conMochila: {
    readonly respuesta: string;
    readonly tokens: ApiTokens;
    readonly packing: PackingResult;
    readonly compresion: MessageCompression | null;
  };
  readonly ahorroEntrada: number;
}
