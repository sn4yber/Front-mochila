import * as React from 'react';
import { Archive, Search } from 'lucide-react';

import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  ArchiveMemoryCard,
  type ArchivedMemoryView,
} from '@/features/archive/components/ArchiveMemoryCard';

interface ArchiveClosetViewProps {
  memories?: readonly ArchivedMemoryView[];
  isLoading?: boolean;
  updatingId?: string | null;
  onRestore?: (id: string) => void;
  onPin?: (id: string) => void;
}

export function ArchiveClosetView({
  memories = [],
  isLoading = false,
  updatingId = null,
  onRestore,
  onPin,
}: ArchiveClosetViewProps) {
  const [search, setSearch] = React.useState('');

  const filtered = React.useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return memories;
    return memories.filter(
      (item) =>
        item.summary.toLowerCase().includes(query) || item.content.toLowerCase().includes(query),
    );
  }, [memories, search]);

  return (
    <section className="flex h-full min-w-0 flex-1 flex-col bg-background">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border/80 px-6 py-4 pl-14 lg:pl-6">
        <div>
          <h1 className="text-sm font-semibold tracking-tight text-foreground">
            Armario de Memoria (Sin Borrado)
          </h1>
          <p className="text-xs text-muted-foreground">
            Los recuerdos archivados se conservan aqui y pueden restaurarse a memoria activa o
            fijarse en el Pasaporte.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar en el armario..."
            className="h-8 pl-8 text-xs"
            disabled={memories.length === 0}
          />
        </div>
      </header>

      <ScrollArea className="flex-1 px-6 py-5">
        <div className="mx-auto max-w-4xl space-y-3">
          {isLoading ? (
            <div className="space-y-3">
              <div className="h-28 animate-pulse rounded-xl bg-muted/60" />
              <div className="h-28 animate-pulse rounded-xl bg-muted/45" />
            </div>
          ) : filtered.length === 0 ? (
            <Card className="border-dashed py-10 text-center">
              <CardContent className="flex flex-col items-center gap-2">
                <div className="flex size-10 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                  <Archive className="size-5" />
                </div>
                <p className="text-sm font-semibold text-foreground">
                  {memories.length === 0 ? 'Armario vacio' : 'Sin resultados para tu busqueda'}
                </p>
                <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
                  {memories.length === 0
                    ? 'Cuando se conecte el backend, los recuerdos archivados apareceran aqui listos para restaurarse o fijarse.'
                    : 'Prueba con otro termino de busqueda.'}
                </p>
              </CardContent>
            </Card>
          ) : (
            filtered.map((memory) => (
              <ArchiveMemoryCard
                key={memory.id}
                memory={memory}
                isUpdating={updatingId === memory.id}
                onRestore={onRestore}
                onPin={onPin}
              />
            ))
          )}
        </div>
      </ScrollArea>
    </section>
  );
}
