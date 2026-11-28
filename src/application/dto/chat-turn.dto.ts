import type {
  ApiTokens,
  BackendComparison,
  MemoryChanges,
  MessageCompression,
  PackingResult,
} from '@/domain/entities/packing.entity';

/** Un turno del chat con la respuesta real de Gemini, selección de Mochila y comparación opcional. */
export interface ChatTurn {
  readonly id: string;
  readonly number: number;
  readonly question: string;
  readonly answer: string;
  readonly tokens: ApiTokens;
  readonly packing: PackingResult;
  readonly changes: MemoryChanges;
  readonly compression: MessageCompression | null;
  readonly profile: string;
  readonly profileChanged: boolean;
  /** Resultado bajo demanda de POST /api/comparar para este turno. */
  readonly comparison: BackendComparison | null;
}
