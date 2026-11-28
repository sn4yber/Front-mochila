import * as React from 'react';

import type { ChatTurn } from '@/application/dto/chat-turn.dto';
import { AppError } from '@/core/errors/app-error';
import type { Corpus } from '@/domain/entities/corpus.entity';
import type { Memory } from '@/domain/entities/memory.entity';
import { EMPTY_OVERRIDES, type MemoryOverrides } from '@/domain/entities/packing.entity';
import type { MochilaRepository } from '@/domain/repositories/mochila.repository';

export const BUDGET_PRESETS = [40, 60, 80, 120] as const;
export const DEFAULT_BUDGET = 80;
export const TOP_K = 5;

export type LoadStatus = 'loading' | 'ready' | 'error';

export interface UseMochilaResult {
  readonly status: LoadStatus;
  readonly error: string | null;
  readonly corpus: Corpus | null;
  readonly turns: readonly ChatTurn[];
  readonly selectedTurn: ChatTurn | null;
  readonly isSending: boolean;
  readonly budget: number;
  readonly overrides: MemoryOverrides;
  /** Recuerdos fijados (Pasaporte) según el corpus y los cambios de la persona. */
  readonly passport: readonly Memory[];
  /** Recuerdos archivados (Armario). */
  readonly archived: readonly Memory[];
  /** Referencias marcadas por quien pregunta, por id de turno. */
  readonly references: Readonly<Record<string, readonly string[]>>;
  ask(question: string): Promise<void>;
  selectTurn(turnId: string): void;
  setBudget(budget: number): void;
  setPinned(id: string, pinned: boolean): void;
  restore(id: string): void;
  pinFromArchive(id: string): void;
  /** Marca qué recuerdos responden una pregunta sin referencia y recalcula la exactitud. */
  setReference(turnId: string, ids: readonly string[]): void;
  retry(): void;
}

function toMessage(error: unknown, fallback: string): string {
  if (error instanceof AppError) return error.message;
  if (error instanceof Error && error.message) return `${fallback} Detalle: ${error.message}`;
  return fallback;
}

function effectivePinned(memory: Memory, overrides: MemoryOverrides): boolean {
  return overrides.pinned[memory.id] ?? memory.pinned;
}

function effectiveArchived(memory: Memory, overrides: MemoryOverrides): boolean {
  return overrides.archived[memory.id] ?? memory.status === 'archived';
}

/**
 * Estado de la Mochila: corpus, turnos, presupuesto y overrides.
 * Al cambiar presupuesto o fijados recalcula el último turno.
 */
export function useMochila(repository: MochilaRepository, corpusId = 'hackathon'): UseMochilaResult {
  const [status, setStatus] = React.useState<LoadStatus>('loading');
  const [error, setError] = React.useState<string | null>(null);
  const [corpus, setCorpus] = React.useState<Corpus | null>(null);
  const [turns, setTurns] = React.useState<ChatTurn[]>([]);
  const [selectedTurnId, setSelectedTurnId] = React.useState<string | null>(null);
  const [isSending, setIsSending] = React.useState(false);
  const [budget, setBudgetState] = React.useState<number>(DEFAULT_BUDGET);
  const [overrides, setOverrides] = React.useState<MemoryOverrides>(EMPTY_OVERRIDES);
  const [references, setReferences] = React.useState<Readonly<Record<string, readonly string[]>>>({});
  const [reloadKey, setReloadKey] = React.useState(0);

  const turnsRef = React.useRef<ChatTurn[]>([]);
  turnsRef.current = turns;
  const requestRef = React.useRef(0);

  React.useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    setError(null);
    repository
      .getCorpus(corpusId)
      .then((loaded) => {
        if (cancelled) return;
        setCorpus(loaded);
        setStatus('ready');
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setError(toMessage(cause, 'No pudimos cargar los recuerdos. Revisa la conexión y vuelve a intentar.'));
        setStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, [repository, corpusId, reloadKey]);

  const buildTurn = React.useCallback(
    async (
      id: string,
      number: number,
      question: string,
      nextBudget: number,
      nextOverrides: MemoryOverrides,
      expected: readonly string[] | undefined,
    ): Promise<ChatTurn> => {
      const request = { corpusId, question, budget: nextBudget, overrides: nextOverrides };
      const [packing, comparison] = await Promise.all([
        repository.pack(request),
        repository.compare({ ...request, k: TOP_K, expected }),
      ]);
      return { id, number, question, packing, comparison, outputTokens: null };
    },
    [repository, corpusId],
  );

  /** Recalcula el último turno con el presupuesto, los overrides y las referencias actuales. */
  const recomputeLast = React.useCallback(
    async (nextBudget: number, nextOverrides: MemoryOverrides, nextReferences: Record<string, readonly string[]>) => {
      const last = turnsRef.current.at(-1);
      if (!last) return;
      const requestId = ++requestRef.current;
      try {
        const updated = await buildTurn(
          last.id,
          last.number,
          last.question,
          nextBudget,
          nextOverrides,
          nextReferences[last.id],
        );
        if (requestId !== requestRef.current) return;
        setTurns((current) => current.map((turn) => (turn.id === updated.id ? updated : turn)));
        setError(null);
      } catch (cause: unknown) {
        if (requestId !== requestRef.current) return;
        setError(toMessage(cause, 'No pudimos recalcular el turno. Vuelve a cambiar el presupuesto para reintentar.'));
      }
    },
    [buildTurn],
  );

  const ask = React.useCallback(
    async (question: string) => {
      const trimmed = question.trim();
      if (!trimmed || status !== 'ready') return;
      const number = turnsRef.current.length + 1;
      const id = `t${number}`;
      setIsSending(true);
      const requestId = ++requestRef.current;
      try {
        const turn = await buildTurn(id, number, trimmed, budget, overrides, references[id]);
        if (requestId !== requestRef.current) return;
        setTurns((current) => [...current, turn]);
        setSelectedTurnId(id);
        setError(null);
      } catch (cause: unknown) {
        setError(toMessage(cause, 'No pudimos empacar la pregunta. Vuelve a enviarla.'));
      } finally {
        setIsSending(false);
      }
    },
    [buildTurn, budget, overrides, references, status],
  );

  const setBudget = React.useCallback(
    (nextBudget: number) => {
      setBudgetState(nextBudget);
      void recomputeLast(nextBudget, overrides, references);
    },
    [overrides, references, recomputeLast],
  );

  const applyOverrides = React.useCallback(
    (next: MemoryOverrides) => {
      setOverrides(next);
      void recomputeLast(budget, next, references);
    },
    [budget, references, recomputeLast],
  );

  const setPinned = React.useCallback(
    (id: string, pinned: boolean) => {
      applyOverrides({ ...overrides, pinned: { ...overrides.pinned, [id]: pinned } });
    },
    [applyOverrides, overrides],
  );

  const restore = React.useCallback(
    (id: string) => {
      applyOverrides({ ...overrides, archived: { ...overrides.archived, [id]: false } });
    },
    [applyOverrides, overrides],
  );

  const pinFromArchive = React.useCallback(
    (id: string) => {
      applyOverrides({
        pinned: { ...overrides.pinned, [id]: true },
        archived: { ...overrides.archived, [id]: false },
      });
    },
    [applyOverrides, overrides],
  );

  const setReference = React.useCallback(
    (turnId: string, ids: readonly string[]) => {
      const next = { ...references, [turnId]: ids };
      setReferences(next);
      const turn = turnsRef.current.find((item) => item.id === turnId);
      if (!turn) return;
      void buildTurn(turn.id, turn.number, turn.question, turn.packing.budget, overrides, ids)
        .then((updated) => {
          setTurns((current) =>
            current.map((item) => (item.id === updated.id ? { ...updated, packing: item.packing } : item)),
          );
        })
        .catch((cause: unknown) => {
          setError(toMessage(cause, 'No pudimos calcular la exactitud. Vuelve a marcar los recuerdos.'));
        });
    },
    [buildTurn, overrides, references],
  );

  const passport = React.useMemo(
    () =>
      corpus
        ? corpus.memories.filter(
            (memory) => effectivePinned(memory, overrides) && !effectiveArchived(memory, overrides),
          )
        : [],
    [corpus, overrides],
  );

  const archived = React.useMemo(
    () => (corpus ? corpus.memories.filter((memory) => effectiveArchived(memory, overrides)) : []),
    [corpus, overrides],
  );

  const selectedTurn =
    turns.find((turn) => turn.id === selectedTurnId) ?? turns.at(-1) ?? null;

  return {
    status,
    error,
    corpus,
    turns,
    selectedTurn,
    isSending,
    budget,
    overrides,
    passport,
    archived,
    references,
    ask,
    selectTurn: setSelectedTurnId,
    setBudget,
    setPinned,
    restore,
    pinFromArchive,
    setReference,
    retry: () => setReloadKey((key) => key + 1),
  };
}
