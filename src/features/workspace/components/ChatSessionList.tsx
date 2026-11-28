import { BookOpen } from 'lucide-react';

import { cn } from '@/lib/utils';

export interface ChatSessionItemView {
  readonly id: string;
  readonly title: string;
  readonly detail?: string;
}

interface ChatSessionListProps {
  sessions: readonly ChatSessionItemView[];
  activeSessionId?: string | null;
  isLoading?: boolean;
  onSelectSession?: (sessionId: string) => void;
}

/** Conversaciones: hoy cada corpus es una conversación con su propia memoria. */
export function ChatSessionList({
  sessions,
  activeSessionId = null,
  isLoading = false,
  onSelectSession,
}: ChatSessionListProps) {
  return (
    <section aria-labelledby="conversaciones-titulo" className="flex flex-col gap-2">
      <h2 id="conversaciones-titulo" className="px-1 text-caption font-semibold text-muted-foreground">
        Conversación
      </h2>

      {isLoading ? (
        <div className="h-14 rounded-md bg-muted" aria-busy="true" aria-label="Cargando la conversación" />
      ) : sessions.length === 0 ? (
        <p className="rounded-md border border-dashed border-border px-3 py-3 text-caption text-muted-foreground">
          No hay memorias cargadas. Revisa la conexión y recarga la página.
        </p>
      ) : (
        <ul className="flex flex-col gap-1">
          {sessions.map((session) => {
            const isActive = session.id === activeSessionId;
            return (
              <li key={session.id}>
                <button
                  type="button"
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => onSelectSession?.(session.id)}
                  className={cn(
                    'flex min-h-11 w-full cursor-pointer items-start gap-2 rounded-md px-3 py-2 text-left transition-colors duration-150 ease-standard',
                    isActive ? 'bg-accent text-foreground' : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                  )}
                >
                  <BookOpen className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-caption font-semibold">{session.title}</span>
                    {session.detail && (
                      <span className="block truncate text-caption text-muted-foreground">{session.detail}</span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
