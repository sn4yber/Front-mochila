import * as React from 'react';

import type { ChatTurn } from '@/application/dto/chat-turn.dto';
import { AppError } from '@/core/errors/app-error';
import type { Memory } from '@/domain/entities/memory.entity';
import type { BackendComparison } from '@/domain/entities/packing.entity';
import type { MochilaRepository } from '@/domain/repositories/mochila.repository';

export const MAX_CHAT_CHARS = 20_000;

export type LoadStatus = 'loading' | 'ready' | 'error';

export interface UseMochilaResult {
  readonly status: LoadStatus;
  readonly error: string | null;
  readonly modelo: string;
  readonly budget: number;
  readonly profile: string;
  readonly memories: readonly Memory[];
  readonly passport: readonly Memory[];
  readonly archived: readonly Memory[];
  readonly turns: readonly ChatTurn[];
  readonly selectedTurn: ChatTurn | null;
  readonly lastComparison: BackendComparison | null;
  readonly isSending: boolean;
  readonly isComparing: boolean;
  readonly isClearing: boolean;
  readonly mutatingMemoryId: string | null;
  ask(mensaje: string): Promise<void>;
  compareMessage(mensaje: string, attachToTurnId?: string): Promise<BackendComparison | null>;
  selectTurn(turnId: string): void;
  togglePin(id: string): Promise<void>;
  archive(id: string): Promise<void>;
  restore(id: string): Promise<void>;
  pinFromArchive(id: string): Promise<void>;
  clearAll(): Promise<void>;
  refreshState(): Promise<void>;
  clearError(): void;
}

function toMessage(error: unknown, fallback: string): string {
  if (error instanceof AppError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

function syncMemoryInList(list: readonly Memory[], updated: Memory): Memory[] {
  return list.map((item) =>
    item.id === updated.id
      ? {
          ...item,
          pinned: updated.pinned,
          status: updated.status === 'archived' ? 'archived' : item.status === 'archived' ? 'out' : item.status,
          reason:
            updated.status === 'archived'
              ? updated.reason
              : updated.pinned && item.status === 'in'
                ? 'Fijado: entra siempre en el Pasaporte'
                : item.reason,
        }
      : item,
  );
}

export function useMochila(repository: MochilaRepository): UseMochilaResult {
  const [status, setStatus] = React.useState<LoadStatus>('loading');
  const [error, setError] = React.useState<string | null>(null);
  const [modelo, setModelo] = React.useState<string>('');
  const [budget, setBudget] = React.useState<number>(120);
  const [profile, setProfile] = React.useState<string>('');
  const [memories, setMemories] = React.useState<readonly Memory[]>([]);
  const [turns, setTurns] = React.useState<ChatTurn[]>([]);
  const [selectedTurnId, setSelectedTurnId] = React.useState<string | null>(null);
  const [lastComparison, setLastComparison] = React.useState<BackendComparison | null>(null);
  const [isSending, setIsSending] = React.useState(false);
  const [isComparing, setIsComparing] = React.useState(false);
  const [isClearing, setIsClearing] = React.useState(false);
  const [mutatingMemoryId, setMutatingMemoryId] = React.useState<string | null>(null);

  const budgetRef = React.useRef(budget);
  budgetRef.current = budget;

  const refreshState = React.useCallback(async () => {
    setError(null);
    try {
      const state = await repository.getState();
      setModelo(state.modelo);
      setBudget(state.presupuesto);
      setProfile(state.perfil);
      setMemories(state.memories);
      setStatus('ready');
    } catch (cause) {
      setError(
        toMessage(
          cause,
          'No pudimos conectar con el backend de MOCHILA. Si Render estaba iniciando, vuelve a intentar.',
        ),
      );
      setStatus((prev) => (prev === 'ready' ? 'ready' : 'error'));
    }
  }, [repository]);

  React.useEffect(() => {
    setStatus('loading');
    void refreshState();
  }, [refreshState]);

  const ask = React.useCallback(
    async (mensaje: string) => {
      const trimmed = mensaje.trim();
      if (!trimmed || isSending) return;
      if (trimmed.length > MAX_CHAT_CHARS) {
        setError(`El mensaje supera el máximo de ${MAX_CHAT_CHARS.toLocaleString('es-ES')} caracteres.`);
        return;
      }

      setIsSending(true);
      setError(null);
      try {
        const result = await repository.chat(trimmed, budgetRef.current);
        const turnNumber = turns.length + 1;
        const turnId = `t${turnNumber}-${Date.now()}`;

        const newTurn: ChatTurn = {
          id: turnId,
          number: turnNumber,
          question: trimmed,
          answer: result.respuesta,
          tokens: result.tokens,
          packing: result.packing,
          changes: result.cambios,
          compression: result.compresion,
          profile: result.perfil,
          profileChanged: result.perfilCambio,
          comparison: null,
        };

        setTurns((current) => [...current, newTurn]);
        setSelectedTurnId(turnId);
        setProfile(result.perfil);

        // Refrescamos /api/estado para mantener recuerdos persistidos sincronizados
        if (result.cambios.agregados > 0 || result.cambios.actualizados > 0) {
          const fresh = await repository.getState();
          setMemories(fresh.memories);
          setProfile(fresh.perfil);
          setModelo(fresh.modelo);
          setBudget(fresh.presupuesto);
        }
      } catch (cause) {
        setError(toMessage(cause, 'No pudimos obtener respuesta del agente. Intenta nuevamente.'));
      } finally {
        setIsSending(false);
      }
    },
    [isSending, repository, turns.length],
  );

  const compareMessage = React.useCallback(
    async (mensaje: string, attachToTurnId?: string): Promise<BackendComparison | null> => {
      const trimmed = mensaje.trim();
      if (!trimmed || isComparing) return null;
      if (trimmed.length > MAX_CHAT_CHARS) {
        setError(`El mensaje supera el máximo de ${MAX_CHAT_CHARS.toLocaleString('es-ES')} caracteres.`);
        return null;
      }

      setIsComparing(true);
      setError(null);
      try {
        const comparison = await repository.compare(trimmed, budgetRef.current);
        setLastComparison(comparison);
        if (attachToTurnId) {
          setTurns((current) =>
            current.map((turn) =>
              turn.id === attachToTurnId ? { ...turn, comparison } : turn,
            ),
          );
        }
        return comparison;
      } catch (cause) {
        setError(toMessage(cause, 'No pudimos ejecutar la comparación contra Gemini.'));
        return null;
      } finally {
        setIsComparing(false);
      }
    },
    [isComparing, repository],
  );

  const applyMemoryUpdate = React.useCallback((updated: Memory) => {
    setMemories((current) => {
      const exists = current.some((item) => item.id === updated.id);
      if (!exists) return [...current, updated];
      return current.map((item) => (item.id === updated.id ? updated : item));
    });
    setTurns((current) =>
      current.map((turn) => ({
        ...turn,
        packing: {
          ...turn.packing,
          memories: syncMemoryInList(turn.packing.memories, updated),
        },
      })),
    );
  }, []);

  const togglePin = React.useCallback(
    async (id: string) => {
      setMutatingMemoryId(id);
      setError(null);
      try {
        const updated = await repository.togglePin(id);
        applyMemoryUpdate(updated);
      } catch (cause) {
        setError(toMessage(cause, `No pudimos cambiar el estado fijado del recuerdo ${id}.`));
      } finally {
        setMutatingMemoryId(null);
      }
    },
    [applyMemoryUpdate, repository],
  );

  const archive = React.useCallback(
    async (id: string) => {
      setMutatingMemoryId(id);
      setError(null);
      try {
        const updated = await repository.archive(id);
        applyMemoryUpdate(updated);
      } catch (cause) {
        setError(toMessage(cause, `No pudimos archivar el recuerdo ${id}.`));
      } finally {
        setMutatingMemoryId(null);
      }
    },
    [applyMemoryUpdate, repository],
  );

  const restore = React.useCallback(
    async (id: string) => {
      setMutatingMemoryId(id);
      setError(null);
      try {
        const updated = await repository.restore(id);
        applyMemoryUpdate(updated);
      } catch (cause) {
        setError(toMessage(cause, `No pudimos restaurar el recuerdo ${id}.`));
      } finally {
        setMutatingMemoryId(null);
      }
    },
    [applyMemoryUpdate, repository],
  );

  const pinFromArchive = React.useCallback(
    async (id: string) => {
      setMutatingMemoryId(id);
      setError(null);
      try {
        const restored = await repository.restore(id);
        const finalMemory = restored.pinned ? restored : await repository.togglePin(id);
        applyMemoryUpdate(finalMemory);
      } catch (cause) {
        setError(toMessage(cause, `No pudimos fijar el recuerdo ${id} desde el Armario.`));
      } finally {
        setMutatingMemoryId(null);
      }
    },
    [applyMemoryUpdate, repository],
  );

  const clearAll = React.useCallback(async () => {
    setIsClearing(true);
    setError(null);
    try {
      await repository.clearAll();
      setMemories([]);
      setTurns([]);
      setSelectedTurnId(null);
      setLastComparison(null);
      setProfile('');
    } catch (cause) {
      setError(toMessage(cause, 'No pudimos reiniciar la memoria en el servidor.'));
    } finally {
      setIsClearing(false);
    }
  }, [repository]);

  const passport = React.useMemo(
    () => memories.filter((memory) => memory.pinned && memory.status !== 'archived'),
    [memories],
  );

  const archived = React.useMemo(
    () => memories.filter((memory) => memory.status === 'archived'),
    [memories],
  );

  const selectedTurn = React.useMemo(
    () => turns.find((turn) => turn.id === selectedTurnId) ?? turns.at(-1) ?? null,
    [selectedTurnId, turns],
  );

  return {
    status,
    error,
    modelo,
    budget,
    profile,
    memories,
    passport,
    archived,
    turns,
    selectedTurn,
    lastComparison,
    isSending,
    isComparing,
    isClearing,
    mutatingMemoryId,
    ask,
    compareMessage,
    selectTurn: setSelectedTurnId,
    togglePin,
    archive,
    restore,
    pinFromArchive,
    clearAll,
    refreshState,
    clearError: () => setError(null),
  };
}
