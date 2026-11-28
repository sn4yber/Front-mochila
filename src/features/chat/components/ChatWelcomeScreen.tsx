import { ArrowRight } from 'lucide-react';

export interface PromptSuggestionView {
  readonly id: string;
  /** Nombre del escenario. */
  readonly title: string;
  /** Qué muestra el escenario. */
  readonly description: string;
  /** Texto de la pregunta que se envía. */
  readonly prompt: string;
}

interface ChatWelcomeScreenProps {
  suggestions?: readonly PromptSuggestionView[];
  disabled?: boolean;
  onSelectSuggestion?: (prompt: string) => void;
}

/** Bienvenida alineada a la izquierda: eslogan, qué hace la Mochila y escenarios si el backend los entrega. */
export function ChatWelcomeScreen({
  suggestions = [],
  disabled = false,
  onSelectSuggestion,
}: ChatWelcomeScreenProps) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex max-w-prose flex-col gap-3">
        <h2 className="text-[clamp(1.75rem,1.4rem+1.6vw,2.5rem)] leading-[1.2] font-semibold text-balance">
          Lleva solo lo importante.
        </h2>
        <p className="text-body text-muted-foreground">
          Antes de cada respuesta, la Mochila decide qué recuerdos entran al contexto, cuáles quedan
          fuera y cuáles se archivan sin borrarse. Lo que fijas en el Pasaporte entra siempre.
        </p>
      </div>

      {suggestions.length > 0 && onSelectSuggestion ? (
        <section aria-labelledby="escenarios-titulo" className="flex flex-col gap-3">
          <h3 id="escenarios-titulo" className="text-caption font-semibold text-muted-foreground">
            Preguntas sugeridas
          </h3>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {suggestions.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onSelectSuggestion(item.prompt)}
                  className="group flex h-full w-full cursor-pointer flex-col items-start gap-2 rounded-lg border border-border bg-card p-4 text-left transition-colors duration-150 ease-standard hover:border-primary disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span className="text-caption font-semibold text-muted-foreground">{item.title}</span>
                  <span className="text-body font-semibold text-pretty">{item.prompt}</span>
                  <span className="text-caption text-muted-foreground text-pretty">{item.description}</span>
                  <span className="mt-auto inline-flex items-center gap-1 pt-1 text-caption font-semibold text-primary">
                    Preguntar
                    <ArrowRight
                      className="size-4 motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-standard motion-safe:group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <p className="rounded-lg border border-dashed border-border p-4 text-caption text-muted-foreground">
          Escribe una pregunta abajo para ver qué empaca la Mochila.
        </p>
      )}
    </div>
  );
}
