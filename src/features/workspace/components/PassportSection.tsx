import { Pin, PinOff, Plus } from 'lucide-react';

import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

export interface PassportMemoryView {
  readonly id: string;
  readonly summary: string;
  readonly tokens?: number;
}

interface PassportSectionProps {
  items: readonly PassportMemoryView[];
  isLoading?: boolean;
  onUnpin?: (id: string) => void;
  onAdd?: () => void;
}

export function PassportSection({
  items,
  isLoading = false,
  onUnpin,
  onAdd,
}: PassportSectionProps) {
  return (
    <section aria-label="Pasaporte de recuerdos fijados" className="mb-5">
      <div className="mb-2 flex items-center justify-between px-1">
        <div className="flex items-center gap-1.5">
          <Pin className="size-3 text-indigo-600" />
          <span className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
            Pasaporte ({items.length})
          </span>
        </div>

        {onAdd && (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={onAdd}
                className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground cursor-pointer"
                aria-label="Fijar nuevo recuerdo en Pasaporte"
              >
                <Plus className="size-3.5" />
              </button>
            </TooltipTrigger>
            <TooltipContent>Agregar al Pasaporte</TooltipContent>
          </Tooltip>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-1.5">
          <div className="h-12 animate-pulse rounded-lg bg-muted/70" />
          <div className="h-12 animate-pulse rounded-lg bg-muted/50" />
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border/80 px-3 py-3 text-xs text-muted-foreground">
          Sin recuerdos fijados. Los datos protegidos del Pasaporte siempre entran al contexto.
        </div>
      ) : (
        <ul className="space-y-1.5">
          {items.map((item) => (
            <li
              key={item.id}
              className="group flex items-start justify-between gap-1.5 rounded-lg border border-indigo-200/70 bg-indigo-50/45 px-2.5 py-2 text-xs"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <Pin className="size-3 shrink-0 text-indigo-600" />
                  <p className="truncate font-medium text-foreground">{item.summary}</p>
                </div>
                {item.tokens !== undefined && (
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {item.tokens} tok · protegido
                  </p>
                )}
              </div>

              {onUnpin && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      onClick={() => onUnpin(item.id)}
                      className="rounded p-1 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 hover:bg-indigo-100 hover:text-indigo-700 cursor-pointer"
                      aria-label={`Quitar ${item.summary} del Pasaporte`}
                    >
                      <PinOff className="size-3" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>Quitar del Pasaporte</TooltipContent>
                </Tooltip>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
