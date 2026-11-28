import { AppError } from '@/core/errors/app-error';
import type { Corpus, CorpusSummary } from '@/domain/entities/corpus.entity';
import type { Memory } from '@/domain/entities/memory.entity';
import type {
  CompareRequest,
  ComparisonResult,
  MemoryOverrides,
  PackRequest,
  PackingResult,
} from '@/domain/entities/packing.entity';
import type { DataSource, MochilaRepository } from '@/domain/repositories/mochila.repository';
import { buildEdges, layoutGraph } from '@/infrastructure/repositories/mock/graph-layout';
import {
  HACKATHON_CORPUS,
  type SeedCorpus,
  type SeedMemory,
} from '@/infrastructure/repositories/mock/hackathon.corpus';
import {
  compareIds,
  extractTerms,
  localScore,
  round2,
} from '@/infrastructure/repositories/mock/text-scoring';

/** Pesos del puntaje de EJEMPLO de la Mochila. */
const LOCAL_WEIGHT = 0.6;
const IMPORTANCE_WEIGHT = 0.4;
const NOISE_THRESHOLD = 0.15;

interface PreparedCorpus {
  readonly seed: SeedCorpus;
  readonly terms: ReadonlyMap<string, readonly string[]>;
  readonly corpus: Corpus;
}

interface ScoredMemory {
  readonly seed: SeedMemory;
  readonly local: number;
  readonly mochila: number;
  readonly pinned: boolean;
  readonly archived: boolean;
}

function prepare(seed: SeedCorpus): PreparedCorpus {
  const terms = new Map(seed.memories.map((memory) => [memory.id, extractTerms(memory.text)]));
  const layoutInput = seed.memories.map((memory) => ({
    id: memory.id,
    terms: terms.get(memory.id) ?? [],
    importance: memory.importance,
  }));
  const edges = buildEdges(layoutInput);
  const nodes = layoutGraph(layoutInput, edges);

  const memories: Memory[] = seed.memories.map((memory, index) => ({
    id: memory.id,
    text: memory.text,
    source: memory.source,
    timestamp: memory.timestamp,
    tokens: memory.tokens,
    pinned: memory.pinned ?? false,
    bm25: 0,
    rank: index + 1,
    status: memory.archived ? 'archived' : 'out',
    reason: memory.archived ? 'Archivado: se guarda en el Armario sin borrarse' : '',
  }));

  return {
    seed,
    terms,
    corpus: {
      id: seed.id,
      name: seed.name,
      description: seed.description,
      memories,
      questions: seed.questions,
      nodes,
      edges,
    },
  };
}

function isPinned(memory: SeedMemory, overrides: MemoryOverrides): boolean {
  return overrides.pinned[memory.id] ?? memory.pinned ?? false;
}

function isArchived(memory: SeedMemory, overrides: MemoryOverrides): boolean {
  return overrides.archived[memory.id] ?? memory.archived ?? false;
}

function sumTokens(memories: readonly Memory[]): number {
  return memories.reduce((total, memory) => total + memory.tokens, 0);
}

/** Repositorio de EJEMPLO: calcula todo en el navegador, sin red ni modelo. */
export class MockMochilaRepository implements MochilaRepository {
  readonly dataSource: DataSource = 'example';

  private readonly corpora: ReadonlyMap<string, PreparedCorpus>;

  constructor(seeds: readonly SeedCorpus[] = [HACKATHON_CORPUS]) {
    this.corpora = new Map(seeds.map((seed) => [seed.id, prepare(seed)]));
  }

  async listCorpora(): Promise<readonly CorpusSummary[]> {
    return [...this.corpora.values()].map(({ corpus }) => ({
      id: corpus.id,
      name: corpus.name,
      description: corpus.description,
      memoryCount: corpus.memories.length,
      questionCount: corpus.questions.length,
    }));
  }

  async getCorpus(id: string): Promise<Corpus> {
    return this.require(id).corpus;
  }

  async pack(request: PackRequest): Promise<PackingResult> {
    const prepared = this.require(request.corpusId);
    const memories = this.select(prepared, request);
    return {
      question: request.question,
      budget: request.budget,
      memories,
      usedTokens: sumTokens(memories.filter((memory) => memory.status === 'in')),
      pinnedTokens: sumTokens(memories.filter((memory) => memory.pinned && memory.status === 'in')),
    };
  }

  async compare(request: CompareRequest): Promise<ComparisonResult> {
    const prepared = this.require(request.corpusId);
    const all = this.select(prepared, request);
    const scored = this.score(prepared, request.question, request.overrides);
    const localById = new Map(scored.map((item) => [item.seed.id, item.local]));

    // Top-K convencional: solo puntaje local, sin presupuesto, sin descartar repetidos ni archivados.
    const topk = [...all]
      .sort(
        (a, b) =>
          (localById.get(b.id) ?? 0) - (localById.get(a.id) ?? 0) || compareIds(a.id, b.id),
      )
      .slice(0, request.k);
    const mochila = all.filter((memory) => memory.status === 'in');

    const known = prepared.seed.questions.find(
      (question) => question.text.trim().toLowerCase() === request.question.trim().toLowerCase(),
    );
    const expected = request.expected && request.expected.length > 0 ? request.expected : known?.expected ?? [];

    return {
      question: request.question,
      k: request.k,
      budget: request.budget,
      topk,
      mochila,
      expected,
      withoutMochila: { tokens: sumTokens(topk), source: 'estimado' },
      withMochila: { tokens: sumTokens(mochila), source: 'estimado' },
    };
  }

  private require(id: string): PreparedCorpus {
    const prepared = this.corpora.get(id);
    if (!prepared) {
      throw new AppError(
        `No encontramos la memoria «${id}» en los datos de ejemplo. Recarga la página para volver a las bases del hackathon.`,
        'CORPUS_NOT_FOUND',
        404,
      );
    }
    return prepared;
  }

  private score(prepared: PreparedCorpus, question: string, overrides: MemoryOverrides): ScoredMemory[] {
    const questionTerms = extractTerms(question);
    return prepared.seed.memories.map((seed) => {
      const local = localScore(questionTerms, prepared.terms.get(seed.id) ?? []);
      return {
        seed,
        local,
        mochila: LOCAL_WEIGHT * local + IMPORTANCE_WEIGHT * seed.importance,
        pinned: isPinned(seed, overrides),
        archived: isArchived(seed, overrides),
      };
    });
  }

  /**
   * Selección de EJEMPLO:
   * 1) los archivados quedan archivados; 2) los fijados siempre entran;
   * 3) el resto por puntaje descendente: repetido, ruido, cabe o no cabe.
   */
  private select(prepared: PreparedCorpus, request: PackRequest): Memory[] {
    const scored = this.score(prepared, request.question, request.overrides).sort(
      (a, b) => b.mochila - a.mochila || compareIds(a.seed.id, b.seed.id),
    );
    const rankById = new Map(scored.map((item, index) => [item.seed.id, index + 1]));
    const decisions = new Map<string, Pick<Memory, 'status' | 'reason'>>();
    const chosen = new Set<string>();
    let used = 0;

    for (const item of scored) {
      if (item.archived) {
        decisions.set(item.seed.id, {
          status: 'archived',
          reason: 'Archivado: se guarda en el Armario sin borrarse',
        });
      } else if (item.pinned) {
        decisions.set(item.seed.id, {
          status: 'in',
          reason: 'Fijado: está en el Pasaporte y siempre entra',
        });
        chosen.add(item.seed.id);
        used += item.seed.tokens;
      }
    }

    for (const item of scored) {
      const id = item.seed.id;
      if (decisions.has(id)) continue;
      const original = item.seed.duplicateOf;
      if (original && chosen.has(original)) {
        decisions.set(id, { status: 'out', reason: `Repite a ${original}: se descarta por duplicado` });
      } else if (item.mochila < NOISE_THRESHOLD) {
        decisions.set(id, { status: 'out', reason: 'Ruido: no responde a la pregunta' });
      } else if (used + item.seed.tokens <= request.budget) {
        decisions.set(id, {
          status: 'in',
          reason: `Seleccionado: puntaje ${item.mochila.toFixed(2)}`,
        });
        chosen.add(id);
        used += item.seed.tokens;
      } else {
        decisions.set(id, {
          status: 'out',
          reason: `Bajo presupuesto: no cabe en ${request.budget} tokens`,
        });
      }
    }

    return scored
      .map((item): Memory => {
        const decision = decisions.get(item.seed.id) ?? { status: 'out', reason: '' };
        return {
          id: item.seed.id,
          text: item.seed.text,
          source: item.seed.source,
          timestamp: item.seed.timestamp,
          tokens: item.seed.tokens,
          pinned: item.pinned,
          bm25: round2(item.local),
          rank: rankById.get(item.seed.id) ?? 0,
          status: decision.status,
          reason: decision.reason,
        };
      })
      .sort((a, b) => compareIds(a.id, b.id));
  }
}
