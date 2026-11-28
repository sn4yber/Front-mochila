import { MessageSquare } from 'lucide-react';

import { cn } from '@/lib/utils';

export interface ChatSessionItemView {
  readonly id: string;
  readonly title: string;
  readonly updatedLabel?: string;
  readonly turnCount?: number;
}

interface ChatSessionListProps {
  sessions: readonly ChatSessionItemView[];
  activeSessionId?: string | null;
  isLoading?: boolean;
  onSelectSession?: (sessionId: string) => void;
}

export function ChatSessionList({
  sessions,
  activeSessionId = null,
  isLoading = false,
  onSelectSession,
}: ChatSessionListProps) {
  return (
    <section aria-label="Lista de conversaciones">
      <div className="mb-2 px-1">
        <span className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
          Conversaciones
        </span>
      </div>

      {isLoading ? (
        <div className="space-y-1.5">
          <div className="h-10 animate-pulse rounded-lg bg-muted/70" />
          <div className="h-10 animate-pulse rounded-lg bg-muted/50" />
        </div>
      ) : sessions.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border/80 px-3 py-3 text-xs text-muted-foreground">
          Aun no hay conversaciones registradas.
        </div>
      ) : (
        <ul className="space-y-1">
          {sessions.map((session) => {
            const isActive = session.id === activeSessionId;
            return (
              <li key={session.id}>
                <button
                  type="button"
                  onClick={() => onSelectSession?.(session.id)}
                  className={cn(
                    'flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer',
                    isActive
                      ? 'bg-accent text-foreground'
                      : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
                  )}
                >
                  <MessageSquare className="mt-0.5 size-3.5 shrink-0 opacity-70" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium">{session.title}</p>
                    {(session.turnCount !== undefined || session.updatedLabel) && (
                      <p className="mt-0.5 truncate text-[10px] text-muted-foreground">
                        {session.turnCount !== undefined ? `${session.turnCount} turno(s)` : ''}
                        {session.turnCount !== undefined && session.updatedLabel ? ' · ' : ''}
                        {session.updatedLabel ?? ''}
                      </p>
                    )}
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
