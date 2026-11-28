import * as React from 'react';

import { AppError } from '@/core/errors/app-error';
import type {
  ContextCompressionResult,
  ContextQuestionComparison,
} from '@/domain/entities/context.entity';
import type { ContextCompressorRepository } from '@/domain/repositories/context-compressor.repository';

export const MAX_CONTEXT_TEXT_CHARS = 100_000;
export const DEFAULT_CONTEXT_BUDGET = 300;
export const MIN_CONTEXT_BUDGET = 20;
export const MAX_CONTEXT_BUDGET = 20_000;

export interface UseContextCompressorResult {
  readonly compression: ContextCompressionResult | null;
  readonly qaComparison: ContextQuestionComparison | null;
  readonly isCompressing: boolean;
  readonly isAsking: boolean;
  readonly error: string | null;
  compress(texto: string, pregunta?: string, presupuesto?: number): Promise<void>;
  ask(texto: string, pregunta: string, presupuesto?: number): Promise<void>;
  reset(): void;
}

function toMessage(error: unknown, fallback: string): string {
  if (error instanceof AppError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export function useContextCompressor(
  repository: ContextCompressorRepository,
): UseContextCompressorResult {
  const [compression, setCompression] = React.useState<ContextCompressionResult | null>(null);
  const [qaComparison, setQaComparison] = React.useState<ContextQuestionComparison | null>(null);
  const [isCompressing, setIsCompressing] = React.useState(false);
  const [isAsking, setIsAsking] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const validateBase = (texto: string): string | null => {
    const trimmed = texto.trim();
    if (!trimmed) {
      setError('Pega un texto o carga un archivo antes de comprimir.');
      return null;
    }
    if (trimmed.length > MAX_CONTEXT_TEXT_CHARS) {
      setError(
        `El texto supera el máximo de ${MAX_CONTEXT_TEXT_CHARS.toLocaleString('es-ES')} caracteres.`,
      );
      return null;
    }
    return trimmed;
  };

  const compress = React.useCallback(
    async (texto: string, pregunta = '', presupuesto = DEFAULT_CONTEXT_BUDGET) => {
      const validText = validateBase(texto);
      if (!validText || isCompressing) return;

      setIsCompressing(true);
      setError(null);
      try {
        const clampedBudget = Math.min(
          Math.max(Math.round(presupuesto) || DEFAULT_CONTEXT_BUDGET, MIN_CONTEXT_BUDGET),
          MAX_CONTEXT_BUDGET,
        );
        const result = await repository.compress({
          texto: validText,
          pregunta: pregunta.trim() || undefined,
          presupuesto: clampedBudget,
        });
        setCompression(result);
        setQaComparison(null);
      } catch (cause) {
        setError(toMessage(cause, 'No pudimos comprimir el texto.'));
      } finally {
        setIsCompressing(false);
      }
    },
    [isCompressing, repository],
  );

  const ask = React.useCallback(
    async (texto: string, pregunta: string, presupuesto = DEFAULT_CONTEXT_BUDGET) => {
      const validText = validateBase(texto);
      const validQuestion = pregunta.trim();
      if (!validText || isAsking) return;
      if (!validQuestion) {
        setError('Escribe una pregunta para comparar texto completo frente a comprimido con Gemini.');
        return;
      }

      setIsAsking(true);
      setError(null);
      try {
        const clampedBudget = Math.min(
          Math.max(Math.round(presupuesto) || DEFAULT_CONTEXT_BUDGET, MIN_CONTEXT_BUDGET),
          MAX_CONTEXT_BUDGET,
        );
        const result = await repository.ask({
          texto: validText,
          pregunta: validQuestion.slice(0, 500),
          presupuesto: clampedBudget,
        });
        setCompression({
          contexto: result.contexto,
          frases: result.frases,
          tokensOriginal: result.tokensOriginal,
          tokensComprimido: result.tokensComprimido,
          ahorro: result.ahorro,
        });
        setQaComparison(result);
      } catch (cause) {
        setError(toMessage(cause, 'No pudimos obtener la comparativa de Gemini.'));
      } finally {
        setIsAsking(false);
      }
    },
    [isAsking, repository],
  );

  const reset = React.useCallback(() => {
    setCompression(null);
    setQaComparison(null);
    setError(null);
  }, []);

  return {
    compression,
    qaComparison,
    isCompressing,
    isAsking,
    error,
    compress,
    ask,
    reset,
  };
}
