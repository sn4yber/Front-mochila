import { Meter } from '@/components/ui/progress';
import { formatNumber, formatTokens } from '@/lib/format';

interface TokenBudgetCardProps {
  modelo: string;
  usedTokens?: number | null;
  pinnedTokens?: number;
  budget: number;
  isLoading?: boolean;
}

/** Presupuesto de memoria configurado en el servidor y peso real del último turno. */
export function TokenBudgetCard({
  modelo,
  usedTokens = null,
  pinnedTokens = 0,
  budget,
  isLoading = false,
}: TokenBudgetCardProps) {
  return (
    <section
      aria-labelledby="presupuesto-titulo"
      className="flex flex-col gap-3 rounded-lg border border-border bg-background p-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="presupuesto-titulo" className="text-caption font-semibold text-muted-foreground">
          Presupuesto de mochila
        </h2>
        {modelo && (
          <span className="max-w-full truncate rounded-sm bg-muted px-2 py-0.5 text-caption text-muted-foreground">
            {modelo}
          </span>
        )}
      </div>

      {isLoading ? (
        <p className="text-caption text-muted-foreground">Conectando con el backend…</p>
      ) : usedTokens === null ? (
        <div className="flex flex-col gap-1">
          <p className="text-body font-semibold tabular">{formatTokens(budget)}</p>
          <p className="text-caption text-muted-foreground">
            Tope por turno configurado en el servidor. Envía un mensaje para ver el uso real.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <p className="text-body font-semibold tabular" aria-live="polite">
            {formatNumber(usedTokens)} / {formatTokens(budget)}
          </p>
          <Meter
            value={usedTokens}
            max={budget}
            pinnedValue={pinnedTokens}
            label="Tokens de memoria del último turno"
            valueText={`${usedTokens} de ${budget} tokens`}
            indicatorClassName={usedTokens > budget ? 'bg-state-out' : undefined}
          />
          <p className="text-caption text-muted-foreground">
            Presupuesto de memoria del servidor (tokens por recuerdo estimados).
          </p>
        </div>
      )}
    </section>
  );
}
