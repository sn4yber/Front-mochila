import { PinOff } from 'lucide-react';

import { formatTokens } from '@/lib/format';

export interface PassportMemoryView {
  readonly id: string;
  readonly summary: string;
  readonly tokens?: number;
}

interface PassportSectionProps {
  items: readonly PassportMemoryView[];
  isLoading?: boolean;
  onUnpin?: (id: string) => void;
}

/** Pasaporte: recuerdos fijados que siempre entran al contexto. */
export function PassportSection({ items, isLoading = false, onUnpin }: PassportSectionProps) {
  return (
    <section aria-labelledby="pasaporte-titulo" className="flex flex-col gap-2">
      <h2 id="pasaporte-titulo" className="px-1 text-caption font-semibold text-muted-foreground">
        Pasaporte · {items.length} {items.length === 1 ? 'fijado' : 'fijados'}
      </h2>

      {isLoading ? (
        <div className="flex flex-col gap-2" aria-busy="true" aria-label="Cargando el Pasaporte">
          <div className="h-16 rounded-md bg-muted" />
          <div className="h-16 rounded-md bg-muted" />
        </div>
      ) : items.length === 0 ? (
        <p className="rounded-md border border-dashed border-border px-3 py-3 text-caption text-muted-foreground">
          Sin fijados. Fija un recuerdo desde el inspector o el Armario y entrará en cada respuesta.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-start gap-1 rounded-md border border-violet/40 bg-background py-1 pr-1 pl-3"
            >
              <div className="min-w-0 flex-1 py-2">
                <p className="text-caption text-pretty">
                  <span className="font-semibold tabular">{item.id}</span> · {item.summary}
                </p>
                {item.tokens !== undefined && (
                  <p className="text-caption text-muted-foreground tabular">
                    {formatTokens(item.tokens)} · siempre entra
                  </p>
                )}
              </div>
              {onUnpin && (
                <button
                  type="button"
                  onClick={() => onUnpin(item.id)}
                  className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 ease-standard hover:bg-muted hover:text-foreground"
                  aria-label={`Quitar ${item.id} del Pasaporte`}
                >
                  <PinOff className="size-4" aria-hidden="true" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
