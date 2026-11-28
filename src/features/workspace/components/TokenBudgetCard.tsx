import { SampleStamp } from '@/components/common/SampleStamp';
import { Meter } from '@/components/ui/progress';
import { formatNumber, formatTokens } from '@/lib/format';
import { cn } from '@/lib/utils';

interface TokenBudgetCardProps {
  usedTokens?: number | null;
  pinnedTokens?: number;
  budget: number;
  presets: readonly number[];
  disabled?: boolean;
  isExample?: boolean;
  /** Datos reales sin núcleo: no se muestran números. */
  hideNumbers?: boolean;
  onChangeBudget: (nextBudget: number) => void;
}

/** Presupuesto de tokens: uso del último turno y los 4 valores predefinidos. */
export function TokenBudgetCard({
  usedTokens = null,
  pinnedTokens = 0,
  budget,
  presets,
  disabled = false,
  isExample = false,
  hideNumbers = false,
  onChangeBudget,
}: TokenBudgetCardProps) {
  return (
    <section aria-labelledby="presupuesto-titulo" className="flex flex-col gap-3 rounded-lg border border-border bg-background p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="presupuesto-titulo" className="text-caption font-semibold text-muted-foreground">
          Presupuesto de tokens
        </h2>
        {isExample && !hideNumbers && <SampleStamp />}
      </div>

      {hideNumbers ? (
        <p className="text-caption text-muted-foreground">Sin números hasta conectar el núcleo.</p>
      ) : usedTokens === null ? (
        <p className="text-caption text-muted-foreground">
          Haz una pregunta para ver cuánto pesa la mochila.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          <p className="text-body font-semibold tabular" aria-live="polite">
            {formatNumber(usedTokens)} / {formatTokens(budget)}
          </p>
          <Meter
            value={usedTokens}
            max={budget}
            pinnedValue={pinnedTokens}
            label="Peso del último turno"
            valueText={`${usedTokens} de ${budget} tokens`}
            indicatorClassName={usedTokens > budget ? 'bg-state-out' : undefined}
          />
        </div>
      )}

      <div role="group" aria-label="Elegir presupuesto" className="grid grid-cols-4 gap-1">
        {presets.map((preset) => (
          <button
            key={preset}
            type="button"
            disabled={disabled}
            aria-pressed={budget === preset}
            onClick={() => onChangeBudget(preset)}
            className={cn(
              'min-h-11 cursor-pointer rounded-md border text-caption font-semibold tabular transition-colors duration-150 ease-standard disabled:cursor-not-allowed disabled:opacity-50',
              budget === preset
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border text-muted-foreground hover:border-foreground hover:text-foreground',
            )}
          >
            {preset}
          </button>
        ))}
      </div>
      <p className="text-caption text-muted-foreground">Al cambiarlo se recalcula el último turno.</p>
    </section>
  );
}
