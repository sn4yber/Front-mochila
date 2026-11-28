import type { Memory, MemoryStatus } from '@/domain/entities/memory.entity';
import type {
  AgentState,
  ApiTokens,
  BackendComparison,
  ChatTurnResult,
  MemoryChanges,
  MessageCompression,
  PackingResult,
} from '@/domain/entities/packing.entity';

export interface ApiRecuerdo {
  readonly id: number;
  readonly texto: string;
  readonly claves?: string;
  readonly fijado: boolean;
  readonly archivado: boolean;
  readonly creado?: string;
  readonly puntaje?: number;
  readonly tokens?: number;
  readonly razon?: 'irrelevante' | 'redundante' | 'presupuesto' | 'archivado' | string;
}

export interface ApiSeleccion {
  readonly usados: readonly ApiRecuerdo[];
  readonly descartados: readonly ApiRecuerdo[];
  readonly tokensUsados?: number;
  readonly tokensTotales?: number;
}

export interface ApiEstadoResponse {
  readonly modelo: string;
  readonly presupuesto: number;
  readonly perfil: string;
  readonly memorias: readonly ApiRecuerdo[];
}

export interface ApiChatResponse {
  readonly respuesta: string;
  readonly tokens?: Partial<ApiTokens>;
  readonly seleccion?: ApiSeleccion;
  readonly cambios?: Partial<MemoryChanges>;
  readonly compresion?: MessageCompression | null;
  readonly perfil?: string;
  readonly perfilCambio?: boolean;
}

export interface ApiCompararResponse {
  readonly sinMochila: {
    readonly respuesta: string;
    readonly tokens?: Partial<ApiTokens>;
  };
  readonly conMochila: {
    readonly respuesta: string;
    readonly tokens?: Partial<ApiTokens>;
    readonly seleccion?: ApiSeleccion;
    readonly compresion?: MessageCompression | null;
  };
  readonly ahorroEntrada?: number;
}

function estimateTokens(texto: string): number {
  return Math.max(1, Math.ceil(texto.length / 4));
}

export function mapApiTokens(raw?: Partial<ApiTokens>): ApiTokens {
  const entrada = Number(raw?.entrada ?? 0);
  const salida = Number(raw?.salida ?? 0);
  const razonamiento = Number(raw?.razonamiento ?? 0);
  const total = Number(raw?.total ?? entrada + salida + razonamiento);
  return { entrada, salida, razonamiento, total };
}

function mapReason(recuerdo: ApiRecuerdo, status: MemoryStatus, budget: number): string {
  if (status === 'in') {
    if (recuerdo.fijado) return 'Fijado: entra siempre en el Pasaporte';
    const score = typeof recuerdo.puntaje === 'number' ? recuerdo.puntaje.toFixed(2) : '0.00';
    return `Seleccionado: BM25 ${score}`;
  }

  if (status === 'archived' || recuerdo.razon === 'archivado') {
    return 'Archivado: se guarda en el Armario sin borrarse';
  }

  switch (recuerdo.razon) {
    case 'redundante':
      return 'Repite a otro recuerdo ya incluido en la mochila';
    case 'presupuesto':
      return `Bajo presupuesto: supera el tope de ${budget} tokens`;
    case 'irrelevante':
      return 'Ruido: sin coincidencia BM25 con la pregunta';
    default:
      return recuerdo.razon ? `Fuera: ${recuerdo.razon}` : 'Fuera del contexto';
  }
}

export function mapRecuerdoToMemory(
  recuerdo: ApiRecuerdo,
  options: { status?: MemoryStatus; rank?: number; budget?: number } = {},
): Memory {
  const status: MemoryStatus =
    options.status ?? (recuerdo.archivado ? 'archived' : recuerdo.fijado ? 'in' : 'out');
  const budget = options.budget ?? 120;

  return {
    id: String(recuerdo.id),
    text: recuerdo.texto,
    source: recuerdo.claves?.trim() || 'memoria',
    timestamp: recuerdo.creado ?? new Date().toISOString(),
    tokens: typeof recuerdo.tokens === 'number' ? recuerdo.tokens : estimateTokens(recuerdo.texto),
    pinned: Boolean(recuerdo.fijado),
    bm25: typeof recuerdo.puntaje === 'number' ? recuerdo.puntaje : 0,
    rank: options.rank ?? 0,
    status,
    reason: mapReason(recuerdo, status, budget),
  };
}

export function mapSeleccionToPacking(
  seleccion: ApiSeleccion | undefined,
  question: string,
  budget: number,
): PackingResult {
  const usados = seleccion?.usados ?? [];
  const descartados = seleccion?.descartados ?? [];

  const mappedIn = usados.map((item, idx) =>
    mapRecuerdoToMemory(item, { status: 'in', rank: idx + 1, budget }),
  );
  const mappedOut = descartados.map((item, idx) => {
    const status: MemoryStatus =
      item.archivado || item.razon === 'archivado' ? 'archived' : 'out';
    return mapRecuerdoToMemory(item, {
      status,
      rank: mappedIn.length + idx + 1,
      budget,
    });
  });

  const memories = [...mappedIn, ...mappedOut];
  const usedTokens =
    typeof seleccion?.tokensUsados === 'number'
      ? seleccion.tokensUsados
      : mappedIn.reduce((sum, item) => sum + item.tokens, 0);
  const totalMemoryTokens =
    typeof seleccion?.tokensTotales === 'number'
      ? seleccion.tokensTotales
      : memories.reduce((sum, item) => sum + item.tokens, 0);
  const pinnedTokens = mappedIn
    .filter((item) => item.pinned)
    .reduce((sum, item) => sum + item.tokens, 0);

  return {
    question,
    budget,
    memories,
    usedTokens,
    totalMemoryTokens,
    pinnedTokens,
  };
}

export function mapEstadoResponse(raw: ApiEstadoResponse): AgentState {
  const budget = Number(raw.presupuesto) || 120;
  return {
    modelo: raw.modelo || 'gemini',
    presupuesto: budget,
    perfil: raw.perfil ?? '',
    memories: (raw.memorias ?? []).map((item, index) =>
      mapRecuerdoToMemory(item, {
        status: item.archivado ? 'archived' : item.fijado ? 'in' : 'out',
        rank: index + 1,
        budget,
      }),
    ),
  };
}

export function mapChatResponse(
  raw: ApiChatResponse,
  question: string,
  budget: number,
): ChatTurnResult {
  return {
    respuesta: raw.respuesta ?? '',
    tokens: mapApiTokens(raw.tokens),
    packing: mapSeleccionToPacking(raw.seleccion, question, budget),
    cambios: {
      agregados: Number(raw.cambios?.agregados ?? 0),
      actualizados: Number(raw.cambios?.actualizados ?? 0),
      ignorados: Number(raw.cambios?.ignorados ?? 0),
    },
    compresion: raw.compresion ?? null,
    perfil: raw.perfil ?? '',
    perfilCambio: Boolean(raw.perfilCambio),
  };
}

export function mapCompararResponse(
  raw: ApiCompararResponse,
  question: string,
  budget: number,
): BackendComparison {
  const sinTokens = mapApiTokens(raw.sinMochila?.tokens);
  const conTokens = mapApiTokens(raw.conMochila?.tokens);
  const ahorroEntrada =
    typeof raw.ahorroEntrada === 'number'
      ? raw.ahorroEntrada
      : sinTokens.entrada > 0
        ? Math.round((1 - conTokens.entrada / sinTokens.entrada) * 100)
        : 0;

  return {
    question,
    budget,
    sinMochila: {
      respuesta: raw.sinMochila?.respuesta ?? '',
      tokens: sinTokens,
    },
    conMochila: {
      respuesta: raw.conMochila?.respuesta ?? '',
      tokens: conTokens,
      packing: mapSeleccionToPacking(raw.conMochila?.seleccion, question, budget),
      compresion: raw.conMochila?.compresion ?? null,
    },
    ahorroEntrada,
  };
}
