import { ArchiveRestore, Pin } from 'lucide-react';

import { MemoryStatusIcon } from '@/components/common/MemoryStatusIcon';
import { Button } from '@/components/ui/button';
import { formatTokens } from '@/lib/format';

export interface ArchivedMemoryView {
  readonly id: string;
  readonly content: string;
  readonly source: string;
  readonly tokens: number;
  readonly archivedReason: string;
}

interface ArchiveMemoryCardProps {
  memory: ArchivedMemoryView;
  isUpdating?: boolean;
  onRestore?: (id: string) => void;
  onPin?: (id: string) => void;
}

export function ArchiveMemoryCard({ memory, isUpdating = false, onRestore, onPin }: ArchiveMemoryCardProps) {
  return (
    <li className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 motion-safe:animate-in motion-safe:fade-in-0 duration-200">
      <div className="flex items-start gap-3">
        <MemoryStatusIcon status="archived" className="mt-1" />
        <div className="min-w-0 flex-1">
          <p className="text-caption text-muted-foreground tabular">
            <span className="font-semibold">{memory.id}</span> · {formatTokens(memory.tokens)} · {memory.source}
          </p>
          <p className="mt-1 text-body text-pretty">{memory.content}</p>
          <p className="mt-1 text-caption text-muted-foreground">{memory.archivedReason}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {onRestore && (
          <Button variant="outline" size="sm" disabled={isUpdating} onClick={() => onRestore(memory.id)}>
            <ArchiveRestore className="size-4" aria-hidden="true" />
            Restaurar {memory.id}
          </Button>
        )}
        {onPin && (
          <Button variant="quiet" size="sm" disabled={isUpdating} onClick={() => onPin(memory.id)}>
            <Pin className="size-4" aria-hidden="true" />
            Fijar en el Pasaporte
          </Button>
        )}
      </div>
    </li>
  );
}
