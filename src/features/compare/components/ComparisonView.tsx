import * as React from 'react';
import { AlertTriangle, Check } from 'lucide-react';

import type { ChatTurn } from '@/application/dto/chat-turn.dto';
import { computeComparisonMetrics } from '@/application/use-cases/comparison-metrics.use-case';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { reasonKind, type Memory } from '@/domain/entities/memory.entity';
import {
  describeTokenDifference,
  formatAccuracy,
  formatNumber,
  formatTokens,
} from '@/lib/format';
import { cn } from '@/lib/utils';

interface ComparisonViewProps {
  turn: ChatTurn;
  /** Recuerdos del corpus, para marcar la referencia. */
  memories: readonly Memory[];
  /** Referencia marcada por quien pregunta; undefined si no ha marcado. */
  userReference?: readonly string[];
  onSetReference: (ids: readonly string[]) => void;
  /** Título visible del bloque (h2 en pantalla completa, h3 en el panel). */
  headingLevel?: 'h2' | 'h3';
}

interface ColumnProps {
  title: string;
  subtitle: string;
  items: readonly Memory[];
  tokens: number;
  accuracy: number | null;
  expected: ReadonlySet<string>;
  missing: readonly Memory[];
  highlight?: boolean;
  headingAs: 'h3' | 'h4';
}

function flagsFor(memory: Memory, expected: ReadonlySet<string>) {
  const kind = reasonKind(memory.reason);
  const flags: Array<{ label: string; variant: 'in' | 'out' | 'archived' | 'pinned' }> = [];
  if (expected.has(memory.id)) flags.push({ label: 'Responde', variant: 'in' });
  if (kind === 'duplicate') flags.push({ label: 'Repetido', variant: 'out' });
  if (kind === 'noise') flags.push({ label: 'Baja relevancia', variant: 'out' });
  if (memory.status === 'archived') flags.push({ label: 'Archivado', variant: 'archived' });
  if (memory.pinned) flags.push({ label: 'Fijado', variant: 'pinned' });
  return flags;
}

function Column({ title, subtitle, items, tokens, accuracy, expected, missing, highlight, headingAs: ColumnHeading }: ColumnProps) {
  return (
    <article
      aria-label={title}
      className={cn(
        'flex min-w-0 flex-col gap-4 rounded-lg border p-4',
        highlight ? 'border-primary' : 'border-border',
      )}
    >
      <header>
        <ColumnHeading className="text-title font-semibold">{title}</ColumnHeading>
        <p className="text-caption text-muted-foreground">{subtitle}</p>
      </header>
      <dl className="grid grid-cols-2 gap-3 border-y border-border py-3">
        <div>
          <dt className="text-caption text-muted-foreground">Tokens</dt>
          <dd className="text-heading font-semibold tabular">{formatNumber(tokens)}</dd>
        </div>
        <div>
          <dt className="text-caption text-muted-foreground">Exactitud</dt>
          <dd
            className={cn(
              accuracy === null ? 'text-body text-muted-foreground' : 'text-heading font-semibold tabular',
              accuracy !== null && accuracy < 1 && 'text-state-out',
            )}
          >
            {formatAccuracy(accuracy)}
          </dd>
        </div>
      </dl>
      <ol className="flex flex-col">
        {items.map((memory) => (
          <li key={memory.id} className="grid grid-cols-[40px_minmax(0,1fr)_auto] gap-2 border-t border-border py-2 first:border-t-0">
            <span className="text-caption font-semibold text-muted-foreground tabular">{memory.id}</span>
            <div className="min-w-0">
              <p className="text-caption text-pretty">{memory.text}</p>
              {flagsFor(memory, expected).length > 0 && (
                <div className="mt-1 flex flex-wrap gap-1">
                  {flagsFor(memory, expected).map((flag) => (
                    <Badge key={flag.label} variant={flag.variant}>
                      {flag.label}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
            <span className="text-caption font-semibold tabular">{memory.tokens}</span>
          </li>
        ))}
      </ol>
      {missing.length > 0 && (
        <div role="note" className="rounded-md border border-dashed border-state-out p-3">
          <p className="flex items-center gap-2 text-caption font-semibold text-state-out">
            <AlertTriangle className="size-4" aria-hidden="true" />
            {missing.length === 1 ? 'Le faltó un recuerdo esperado' : `Le faltaron ${missing.length} recuerdos esperados`}
          </p>
          {missing.map((memory) => (
            <p key={memory.id} className="mt-1 text-caption">
              <span className="font-semibold tabular">{memory.id}</span> · {memory.text}
            </p>
          ))}
        </div>
      )}
    </article>
  );
}

/**
 * Top-K contra Mochila. Usa container queries: una columna en el panel angosto,
 * dos columnas cuando el contenedor mide 36 rem o más.
 */
export function ComparisonView({
  turn,
  memories,
  userReference,
  onSetReference,
  headingLevel = 'h3',
}: ComparisonViewProps) {
  const { comparison } = turn;
  const metrics = React.useMemo(() => computeComparisonMetrics(comparison), [comparison]);
  const expected = React.useMemo(() => new Set(comparison.expected), [comparison.expected]);
  const byId = React.useMemo(() => new Map(memories.map((memory) => [memory.id, memory])), [memories]);
  const fromCorpus = userReference === undefined && comparison.expected.length > 0;
  const Heading = headingLevel;

  const [draft, setDraft] = React.useState<readonly string[]>(userReference ?? []);
  React.useEffect(() => setDraft(userReference ?? []), [userReference, turn.id]);

  const toMemories = (ids: readonly string[]) =>
    ids.map((id) => byId.get(id)).filter((memory): memory is Memory => memory !== undefined);

  return (
    <div className="@container flex flex-col gap-6">
      <div>
        <p className="text-caption text-muted-foreground">Pregunta del turno {turn.number}</p>
        <Heading className="text-title font-semibold text-pretty">{comparison.question}</Heading>
      </div>

      <dl className="grid grid-cols-1 gap-3 @md:grid-cols-3">
        <div className="rounded-md border border-border p-3">
          <dt className="text-caption text-muted-foreground">Sin Mochila (Top-{comparison.k})</dt>
          <dd className="text-heading font-semibold tabular">{formatTokens(metrics.withoutTokens)}</dd>
        </div>
        <div className="rounded-md border border-primary p-3">
          <dt className="text-caption text-muted-foreground">Con Mochila</dt>
          <dd className="text-heading font-semibold tabular">{formatTokens(metrics.withTokens)}</dd>
        </div>
        <div className="rounded-md border border-border p-3">
          <dt className="text-caption text-muted-foreground">Diferencia</dt>
          <dd className="text-body font-semibold" aria-live="polite">
            {describeTokenDifference(metrics.savedTokens, metrics.savedPercent)}
          </dd>
        </div>
      </dl>
      <p className="-mt-3 text-caption text-muted-foreground">
        Fuente de tokens: {comparison.withMochila.source}. Presupuesto: {formatTokens(comparison.budget)}.
      </p>

      <div className="grid grid-cols-1 gap-4 @xl:grid-cols-2">
        <Column
          title={`Top-${comparison.k}`}
          subtitle={`Los ${comparison.k} recuerdos más parecidos a la pregunta, sin presupuesto`}
          items={comparison.topk}
          tokens={metrics.withoutTokens}
          accuracy={metrics.topkAccuracy}
          expected={expected}
          missing={toMemories(metrics.topkMissing)}
          headingAs={headingLevel === 'h2' ? 'h3' : 'h4'}
        />
        <Column
          title="Mochila"
          subtitle={`Lo que más sirve dentro de ${formatTokens(comparison.budget)}`}
          items={comparison.mochila}
          tokens={metrics.withTokens}
          accuracy={metrics.mochilaAccuracy}
          expected={expected}
          missing={toMemories(metrics.mochilaMissing)}
          headingAs={headingLevel === 'h2' ? 'h3' : 'h4'}
          highlight
        />
      </div>

      {fromCorpus ? (
        <p className="text-caption text-muted-foreground">
          Referencia del corpus: {comparison.expected.join(', ')}. La exactitud cuenta cuántos de esos
          recuerdos entraron en cada lado.
        </p>
      ) : (
        <fieldset className="flex flex-col gap-3 rounded-lg border border-border p-4">
          <legend className="px-1 text-body font-semibold">
            {userReference && userReference.length > 0
              ? 'Referencia marcada por ti'
              : 'Esta pregunta no tiene respuesta de referencia'}
          </legend>
          <p className="text-caption text-muted-foreground">
            Marca los recuerdos que la responden y calculamos la exactitud de los dos lados. Así el
            resultado lo verifica quien pregunta.
          </p>
          <ul className="grid grid-cols-1 gap-x-4 @xl:grid-cols-2">
            {memories.map((memory) => {
              const checked = draft.includes(memory.id);
              return (
                <li key={memory.id}>
                  <label className="flex min-h-11 cursor-pointer items-start gap-3 py-2">
                    <input
                      type="checkbox"
                      className="mt-0.5 size-5 shrink-0 cursor-pointer accent-[var(--primary)]"
                      checked={checked}
                      onChange={() =>
                        setDraft((current) =>
                          checked ? current.filter((id) => id !== memory.id) : [...current, memory.id],
                        )
                      }
                    />
                    <span className="text-caption">
                      <span className="font-semibold tabular">{memory.id}</span> · {memory.text}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={() => onSetReference(draft)} disabled={draft.length === 0}>
              <Check className="size-4" aria-hidden="true" />
              Calcular exactitud
            </Button>
            {draft.length === 0 && (
              <p className="text-caption text-muted-foreground">Marca al menos un recuerdo.</p>
            )}
          </div>
        </fieldset>
      )}
    </div>
  );
}
