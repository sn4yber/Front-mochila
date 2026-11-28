import type { Memory } from '@/domain/entities/memory.entity';

/** Pregunta del corpus. `expected` vacío = sin respuesta de referencia. */
export interface CorpusQuestion {
  readonly id: string;
  readonly text: string;
  readonly expected: readonly string[];
}

/** Nodo del grafo. Posiciones normalizadas de 0 a 1. Fuera del contrato del backend. */
export interface GraphNode {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  /** De 0 a 1. */
  readonly importance: number;
  /** Índice de comunidad (componente conexo). */
  readonly community: number;
}

export interface GraphEdge {
  readonly source: string;
  readonly target: string;
  /** Similitud de 0 a 1. */
  readonly weight: number;
}

export interface Corpus {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  /** Recuerdos base: el estado y la razón se recalculan en cada empaque. */
  readonly memories: readonly Memory[];
  readonly questions: readonly CorpusQuestion[];
  readonly nodes: readonly GraphNode[];
  readonly edges: readonly GraphEdge[];
}

export interface CorpusSummary {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly memoryCount: number;
  readonly questionCount: number;
}
