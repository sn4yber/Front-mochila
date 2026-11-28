import { ArchiveRestore, Pin } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export interface ArchivedMemoryView {
  readonly id: string;
  readonly summary: string;
  readonly content: string;
  readonly tokens?: number;
  readonly archivedReason?: string;
  readonly bm25?: number;
  readonly textRank?: number;
  readonly lowScoreStreak?: number;
}

interface ArchiveMemoryCardProps {
  memory: ArchivedMemoryView;
  isUpdating?: boolean;
  onRestore?: (id: string) => void;
  onPin?: (id: string) => void;
}

export function ArchiveMemoryCard({
  memory,
  isUpdating = false,
  onRestore,
  onPin,
}: ArchiveMemoryCardProps) {
  return (
    <Card className="gap-2 py-3.5">
      <CardContent className="space-y-2.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant="muted">En armario</Badge>
              {memory.tokens !== undefined && (
                <span className="text-[11px] font-medium text-muted-foreground">
                  {memory.tokens} tok
                </span>
              )}
            </div>
            <h3 className="text-sm font-semibold text-foreground">{memory.summary}</h3>
          </div>

          <div className="flex items-center gap-1.5">
            {onRestore && (
              <Button
                variant="outline"
                size="sm"
                disabled={isUpdating}
                className="h-7 gap-1.5 text-xs"
                onClick={() => onRestore(memory.id)}
              >
                <ArchiveRestore className="size-3.5" />
                Restaurar
              </Button>
            )}
            {onPin && (
              <Button
                variant="ghost"
                size="sm"
                disabled={isUpdating}
                className="h-7 gap-1.5 text-xs text-indigo-700 hover:bg-indigo-50 hover:text-indigo-800"
                onClick={() => onPin(memory.id)}
              >
                <Pin className="size-3.5" />
                Fijar
              </Button>
            )}
          </div>
        </div>

        <p className="text-xs leading-relaxed text-muted-foreground">{memory.content}</p>

        {memory.archivedReason && (
          <p className="rounded-md bg-muted/55 px-2.5 py-1.5 text-[11px] text-muted-foreground">
            {memory.archivedReason}
          </p>
        )}

        {(memory.bm25 !== undefined ||
          memory.textRank !== undefined ||
          memory.lowScoreStreak !== undefined) && (
          <div className="flex flex-wrap items-center gap-4 border-t border-border/60 pt-2 text-[11px] text-muted-foreground">
            {memory.bm25 !== undefined && (
              <span>
                BM25: <strong className="text-foreground">{memory.bm25.toFixed(2)}</strong>
              </span>
            )}
            {memory.textRank !== undefined && (
              <span>
                TextRank: <strong className="text-foreground">{memory.textRank.toFixed(2)}</strong>
              </span>
            )}
            {memory.lowScoreStreak !== undefined && (
              <span>
                Turnos bajos: <strong className="text-foreground">{memory.lowScoreStreak}</strong>
              </span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
