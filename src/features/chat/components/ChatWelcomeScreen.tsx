import { Backpack } from 'lucide-react';

import { Badge } from '@/components/ui/badge';

export interface PromptSuggestionView {
  readonly id: string;
  readonly title: string;
  readonly prompt: string;
  readonly tag?: string;
}

interface ChatWelcomeScreenProps {
  suggestions?: readonly PromptSuggestionView[];
  disabled?: boolean;
  onSelectSuggestion?: (prompt: string) => void;
}

export function ChatWelcomeScreen({
  suggestions = [],
  disabled = false,
  onSelectSuggestion,
}: ChatWelcomeScreenProps) {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-14rem)] max-w-2xl flex-col items-center justify-center px-6 py-10 text-center">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Empaca tu contexto con
        </h2>
        <span className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-3 py-1.5 text-2xl font-bold text-white shadow-xs sm:text-3xl">
          <Backpack className="size-6" />
          MOCHILA
        </span>
      </div>

      <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground">
        Antes de cada respuesta, MOCHILA decide que recuerdos entran al contexto, protege siempre
        tu Pasaporte y guarda en el armario lo que sobra sin borrarlo.
      </p>

      {suggestions.length > 0 && onSelectSuggestion ? (
        <div className="mt-8 w-full text-left">
          <p className="mb-2.5 text-xs font-medium text-muted-foreground">
            Escenarios disponibles:
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            {suggestions.map((item) => (
              <button
                key={item.id}
                type="button"
                disabled={disabled}
                onClick={() => onSelectSuggestion(item.prompt)}
                className="flex flex-col justify-between rounded-xl border border-border/80 bg-muted/35 p-3.5 text-left transition-all hover:border-indigo-300 hover:bg-background hover:shadow-xs disabled:pointer-events-none disabled:opacity-50 cursor-pointer"
              >
                <div>
                  {item.tag && (
                    <Badge variant="passport" className="mb-2 text-[10px]">
                      {item.tag}
                    </Badge>
                  )}
                  <p className="text-xs font-semibold text-foreground">{item.title}</p>
                  <p className="mt-1 line-clamp-3 text-[11px] leading-relaxed text-muted-foreground">
                    {item.prompt}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-8 w-full max-w-lg rounded-xl border border-dashed border-border/80 bg-muted/25 px-4 py-3 text-xs text-muted-foreground">
          Los escenarios y prompts sugeridos se cargaran cuando se conecte el backend.
        </div>
      )}
    </div>
  );
}
