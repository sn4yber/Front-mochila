import type { MemoryStatus } from '@/domain/entities/memory.entity';
import { cn } from '@/lib/utils';

interface MemoryStatusIconProps {
  status: MemoryStatus;
  className?: string;
}

/**
 * Forma por estado, además del color y el texto:
 * en la mochila = círculo lleno; fuera = círculo punteado; archivado = cuadro.
 */
export function MemoryStatusIcon({ status, className }: MemoryStatusIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className={cn(
        'size-4 shrink-0',
        status === 'in' && 'text-state-in',
        status === 'out' && 'text-state-out',
        status === 'archived' && 'text-state-archived',
        className,
      )}
    >
      {status === 'in' && <circle cx="8" cy="8" r="6.5" fill="currentColor" />}
      {status === 'out' && (
        <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="3 2.4" />
      )}
      {status === 'archived' && (
        <rect x="2" y="2" width="12" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
      )}
    </svg>
  );
}
