import * as React from 'react';
import { Scissors } from 'lucide-react';

import { computeRealComparisonMetrics } from '@/application/use-cases/comparison-metrics.use-case';
import { Badge } from '@/components/ui/badge';
import { REASON_LABEL, reasonKind, type Memory } from '@/domain/entities/memory.entity';
import type { ApiTokens, BackendComparison } from '@/domain/entities/packing.entity';
import { describeTokenDifference, formatTokens, plural } from '@/lib/format';
import { cn } from '@/lib/utils';

interface ComparisonViewProps {
  comparison: BackendComparison;
  /** Título visible del bloque (h2 en pantalla completa, h3 en el panel). */
  headingLevel?: 'h2' | 'h3';
}

interface ReplyCardProps {
  title: string;
  subtitle: string;
  answer: string;
  tokens: ApiTokens;
  highlight?: boolean;
  headingAs: 'h3' | 'h4';
  footer?: React.ReactNode;
}

function ReplyCard({
  title,
  subtitle,
  answer,
  tokens,
  highlight,
  headingAs: ColumnHeading,
  footer,
}: ReplyCardProps) {
  return (
    <article
      aria-label={title}
      className={cn(
        'flex min-w-0 flex-col gap-4 rounded-lg border bg-card p-4',
        highlight ? 'border-primary' : 'border-border',
      )}
    >
      <header>
        <ColumnHeading className="text-title font-semibold">{title}</ColumnHeading>
        <p className="text-caption text-muted-foreground">{subtitle}</p>
      </header>

      <dl className="grid grid-cols-2 gap-3 border-y border-border py-3 sm:grid-cols-3">
        <div>
          <dt className="text-caption text-muted-foreground">Entrada</dt>
          <dd className="text-body font-semibold tabular">{formatTokens(tokens.entrada)}</dd>
        </div>
        <div>
          <dt className="text-caption text-muted-foreground">Salida</dt>
          <dd className="text-body font-semibold tabular">{formatTokens(tokens.salida)}</dd>
        </div>
        <div>
          <dt className="text-caption text-muted-foreground">Total API</dt>
          <dd className="text-body font-semibold tabular">{formatTokens(tokens.total)}</dd>
        </div>
        {tokens.razonamiento > 0 && (
          <div>
            <dt className="text-caption text-muted-foreground">Razonamiento</dt>
            <dd className="text-body font-semibold tabular">
              {formatTokens(tokens.razonamiento)}
            </dd>
          </div>
        )}
      </dl>

      <div className="flex flex-col gap-1">
        <p className="text-caption font-semibold text-muted-foreground">Respuesta de Gemini</p>
        <p className="text-body text-pretty whitespace-pre-wrap">{answer}</p>
      </div>

      {footer}
    </article>
  );
}

function MemoryMiniList({
  title,
  items,
}: {
  title: string;
  items: readonly Memory[];
}) {
  if (items.length === 0) return null;
  return (
    <div className="flex flex-col gap-2 border-t border-border pt-3">
      <p className="text-caption font-semibold text-muted-foreground">
        {title} ({items.length})
      </p>
      <ul className="flex flex-col gap-2">
        {items.map((memory) => (
          <li
            key={memory.id}
            className="flex flex-wrap items-start justify-between gap-2 rounded-md border border-border bg-background px-3 py-2"
          >
            <div className="min-w-0 flex-1">
              <p className="text-caption text-pretty">
                <span className="font-semibold tabular">#{memory.id}</span> · {memory.text}
              </p>
              <div className="mt-1 flex flex-wrap gap-1">
                {memory.pinned && <Badge variant="pinned">Fijado</Badge>}
                <Badge
                  variant={
                    memory.status === 'in'
                      ? 'in'
                      : memory.status === 'archived'
                        ? 'archived'
                        : 'out'
                  }
                >
                  {REASON_LABEL[reasonKind(memory.reason)]}
                </Badge>
              </div>
            </div>
            <span className="text-caption font-semibold text-muted-foreground tabular">
              ~{formatTokens(memory.tokens)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Comparación real devuelta por POST /api/comparar:
 * Sin Mochila (todas las memorias) frente a Con Mochila (selección + presupuesto).
 */
export function ComparisonView({ comparison, headingLevel = 'h3' }: ComparisonViewProps) {
  const metrics = React.useMemo(() => computeRealComparisonMetrics(comparison), [comparison]);
  const Heading = headingLevel;
  const columnHeading = headingLevel === 'h2' ? 'h3' : 'h4';

  const usedMemories = React.useMemo(
    () => comparison.conMochila.packing.memories.filter((m) => m.status === 'in'),
    [comparison.conMochila.packing.memories],
  );
  const discardedMemories = React.useMemo(
    () => comparison.conMochila.packing.memories.filter((m) => m.status !== 'in'),
    [comparison.conMochila.packing.memories],
  );

  return (
    <div className="@container flex flex-col gap-6">
      <div>
        <p className="text-caption text-muted-foreground">Pregunta comparada en Gemini</p>
        <Heading className="text-title font-semibold text-pretty">{comparison.question}</Heading>
      </div>

      <dl className="grid grid-cols-1 gap-3 @md:grid-cols-3">
        <div className="rounded-md border border-border p-3">
          <dt className="text-caption text-muted-foreground">Entrada sin Mochila</dt>
          <dd className="text-heading font-semibold tabular">
            {formatTokens(metrics.withoutInput)}
          </dd>
        </div>
        <div className="rounded-md border border-primary p-3">
          <dt className="text-caption text-muted-foreground">Entrada con Mochila</dt>
          <dd className="text-heading font-semibold tabular">{formatTokens(metrics.withInput)}</dd>
        </div>
        <div className="rounded-md border border-border p-3">
          <dt className="text-caption text-muted-foreground">Ahorro en entrada</dt>
          <dd className="text-body font-semibold" aria-live="polite">
            {describeTokenDifference(metrics.savedInput, metrics.savedInputPercent)}
          </dd>
        </div>
      </dl>

      {comparison.conMochila.compresion && (
        <div className="flex flex-wrap items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-caption">
          <Scissors className="size-4 text-primary" aria-hidden="true" />
          <span>
            El mensaje fue comprimido automáticamente antes de enviarlo con Mochila:{' '}
            <strong className="tabular">
              {comparison.conMochila.compresion.elegidas}/{comparison.conMochila.compresion.frases}{' '}
              frases
            </strong>{' '}
            (−{comparison.conMochila.compresion.ahorro}%).
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 @xl:grid-cols-2">
        <ReplyCard
          title="Sin Mochila"
          subtitle="Envía todas las memorias activas sin filtro de presupuesto"
          answer={comparison.sinMochila.respuesta}
          tokens={comparison.sinMochila.tokens}
          headingAs={columnHeading}
        />

        <ReplyCard
          title="Con Mochila"
          subtitle={`Selecciona ${plural(usedMemories.length, 'recuerdo', 'recuerdos')} dentro del presupuesto (${formatTokens(comparison.conMochila.packing.budget)})`}
          answer={comparison.conMochila.respuesta}
          tokens={comparison.conMochila.tokens}
          headingAs={columnHeading}
          highlight
          footer={
            <>
              <MemoryMiniList title="Recuerdos usados por Mochila" items={usedMemories} />
              <MemoryMiniList title="Descartados por Mochila" items={discardedMemories} />
            </>
          }
        />
      </div>
    </div>
  );
}
