import { Archive, ArchiveRestore, Pin, PinOff } from 'lucide-react';

import { MemoryStatusIcon } from '@/components/common/MemoryStatusIcon';
import { Button } from '@/components/ui/button';
import {
  REASON_LABEL,
  STATUS_LABEL,
  reasonKind,
  type Memory,
} from '@/domain/entities/memory.entity';
import { formatTokens } from '@/lib/format';
import { cn } from '@/lib/utils';

interface MemoryRowProps {
  memory: Memory;
  /** Referencia para la barra de peso (por ejemplo, el presupuesto). */
  weightBase: number;
  showScores?: boolean;
  disabled?: boolean;
  onTogglePin?: (id: string) => void;
  onArchive?: (id: string) => void;
  onRestore?: (id: string) => void;
}

/** Fila de un recuerdo: estado (forma + color + texto), tokens con barra de peso, razón y puntajes. */
export function MemoryRow({
  memory,
  weightBase,
  showScores = true,
  disabled = false,
  onTogglePin,
  onArchive,
  onRestore,
}: MemoryRowProps) {
  const kind = reasonKind(memory.reason);
  const weight = weightBase > 0 ? Math.min(1, memory.tokens / weightBase) : 0;

  return (
    <li
      className={cn(
        'grid grid-cols-[16px_minmax(0,1fr)] gap-x-3 gap-y-2 border-t border-border px-1 py-3 transition-colors duration-200 ease-standard first:border-t-0',
        memory.status === 'archived' && 'text-muted-foreground',
      )}
    >
      <span className="relative mt-1 inline-flex size-4 self-start">
        <MemoryStatusIcon status={memory.status} />
        {memory.pinned && (
          <span
            aria-hidden="true"
            className="absolute -inset-1 rounded-full border-2 border-violet"
          />
        )}
      </span>

      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <p className="text-caption font-semibold text-muted-foreground tabular">#{memory.id}</p>
          <p className="text-caption font-semibold tabular">~{formatTokens(memory.tokens)}</p>
        </div>
        <p className="mt-1 text-body text-pretty">{memory.text}</p>

        <div aria-hidden="true" className="mt-2 h-1 w-full overflow-hidden rounded-sm bg-border">
          <div
            className={cn(
              'h-full origin-left motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-standard',
              memory.status === 'in' && 'bg-state-in',
              memory.status === 'out' && 'bg-state-out',
              memory.status === 'archived' && 'bg-state-archived',
            )}
            style={{ transform: `scaleX(${weight})` }}
          />
        </div>

        <p className="mt-2 text-caption">
          <span
            className={cn(
              'font-semibold',
              memory.status === 'in' && 'text-state-in',
              memory.status === 'out' && 'text-state-out',
              memory.status === 'archived' && 'text-state-archived',
            )}
          >
            {STATUS_LABEL[memory.status]}
          </span>
          <span className="text-muted-foreground">
            {' · '}
            {memory.reason || REASON_LABEL[kind]}
          </span>
        </p>

        <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          {showScores && (
            <p className="text-caption text-muted-foreground tabular">
              BM25 {memory.bm25.toFixed(2)}
              {memory.rank > 0 && ` · Puesto ${memory.rank}`}
            </p>
          )}

          <div className="ml-auto flex flex-wrap items-center gap-1">
            {memory.status === 'archived' ? (
              onRestore && (
                <Button
                  variant="quiet"
                  size="sm"
                  disabled={disabled}
                  onClick={() => onRestore(memory.id)}
                  className="-my-2"
                >
                  <ArchiveRestore className="size-4" aria-hidden="true" />
                  Restaurar
                </Button>
              )
            ) : (
              <>
                {onTogglePin && (
                  <Button
                    variant="quiet"
                    size="sm"
                    disabled={disabled}
                    aria-pressed={memory.pinned}
                    aria-label={
                      memory.pinned
                        ? `Quitar recuerdo ${memory.id} del Pasaporte`
                        : `Fijar recuerdo ${memory.id} en el Pasaporte`
                    }
                    onClick={() => onTogglePin(memory.id)}
                    className="-my-2"
                  >
                    {memory.pinned ? (
                      <PinOff className="size-4" aria-hidden="true" />
                    ) : (
                      <Pin className="size-4" aria-hidden="true" />
                    )}
                    {memory.pinned ? 'Quitar fijado' : 'Fijar'}
                  </Button>
                )}
                {onArchive && !memory.pinned && (
                  <Button
                    variant="quiet"
                    size="sm"
                    disabled={disabled}
                    aria-label={`Archivar recuerdo ${memory.id}`}
                    onClick={() => onArchive(memory.id)}
                    className="-my-2 -mr-2"
                  >
                    <Archive className="size-4" aria-hidden="true" />
                    Archivar
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </li>
  );
}
