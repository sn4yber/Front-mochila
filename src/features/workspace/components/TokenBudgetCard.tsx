import { cn } from '@/lib/utils';

interface TokenBudgetCardProps {
  usedTokens?: number | null;
  budget?: number | null;
  presets?: readonly number[];
  disabled?: boolean;
  onChangeBudget?: (nextBudget: number) => void;
}

export function TokenBudgetCard({
  usedTokens = null,
  budget = null,
  presets = [],
  disabled = false,
  onChangeBudget,
}: TokenBudgetCardProps) {
  const hasBudget = budget !== null && budget > 0;
  const hasUsage = usedTokens !== null && hasBudget;
  const utilization = hasUsage
    ? Math.min(100, Math.max(0, Math.round((usedTokens / budget) * 100)))
    : 0;

  const radius = 15;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (utilization / 100) * circumference;

  return (
    <div className="rounded-xl border border-indigo-200/75 bg-background p-3 shadow-2xs">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-foreground">
            {hasUsage
              ? `${usedTokens} / ${budget} tok`
              : hasBudget
                ? `Cupo: ${budget} tok`
                : 'Presupuesto de tokens'}
          </p>
          <p className="text-[11px] text-muted-foreground">
            {hasUsage
              ? `${utilization}% de la mochila en uso`
              : 'Pendiente de datos del backend'}
          </p>
        </div>

        <svg className="size-9 shrink-0 -rotate-90" viewBox="0 0 36 36" aria-hidden="true">
          <circle
            cx="18"
            cy="18"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            className="text-indigo-100"
          />
          <circle
            cx="18"
            cy="18"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="text-indigo-600 transition-all duration-300"
          />
        </svg>
      </div>

      {presets.length > 0 && onChangeBudget && (
        <div className="mt-2.5 grid grid-cols-4 gap-1">
          {presets.map((preset) => (
            <button
              key={preset}
              type="button"
              disabled={disabled}
              onClick={() => onChangeBudget(preset)}
              className={cn(
                'rounded-md border py-1 text-[10px] font-medium transition-colors cursor-pointer disabled:pointer-events-none disabled:opacity-50',
                budget === preset
                  ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                  : 'border-border/70 bg-muted/40 text-muted-foreground hover:text-foreground',
              )}
            >
              {preset}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
