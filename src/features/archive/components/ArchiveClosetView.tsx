import * as React from 'react';
import { Archive, Search } from 'lucide-react';

import { RealDataNotice } from '@/components/common/RealDataNotice';
import { Input } from '@/components/ui/input';
import {
  ArchiveMemoryCard,
  type ArchivedMemoryView,
} from '@/features/archive/components/ArchiveMemoryCard';
import { SectionHeader } from '@/features/workspace/components/SectionHeader';

interface ArchiveClosetViewProps {
  titleId: string;
  memories: readonly ArchivedMemoryView[];
  isLoading: boolean;
  hasTurns: boolean;
  showRealNotice: boolean;
  onOpenMenu: () => void;
  onRestore: (id: string) => void;
  onPin: (id: string) => void;
  onUseExample: () => void;
}

/** Armario: lo archivado se guarda sin borrarse y se puede restaurar o fijar. */
export function ArchiveClosetView({
  titleId,
  memories,
  isLoading,
  hasTurns,
  showRealNotice,
  onOpenMenu,
  onRestore,
  onPin,
  onUseExample,
}: ArchiveClosetViewProps) {
  const [search, setSearch] = React.useState('');

  const filtered = React.useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return memories;
    return memories.filter(
      (item) => item.content.toLowerCase().includes(query) || item.id.toLowerCase().includes(query),
    );
  }, [memories, search]);

  return (
    <section aria-labelledby={titleId} className="flex h-full min-h-0 min-w-0 flex-1 flex-col bg-background">
      <SectionHeader
        title="Armario"
        titleId={titleId}
        subtitle="Lo archivado se guarda sin borrarse"
        onOpenMenu={onOpenMenu}
      />
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-6 sm:px-6">
          {showRealNotice ? (
            <RealDataNotice onUseExample={onUseExample} />
          ) : (
            <>
              <p className="max-w-prose text-body text-muted-foreground">
                Restaura un recuerdo para que vuelva a competir por un lugar en la mochila, o fíjalo
                para que entre siempre.{' '}
                {hasTurns ? 'El último turno se recalcula al instante.' : 'Se aplica a tu próxima pregunta.'}
              </p>
              <div className="relative max-w-sm">
                <label htmlFor="armario-buscar" className="sr-only">
                  Buscar en el Armario
                </label>
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="armario-buscar"
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Buscar por texto o id"
                  className="pl-9"
                  disabled={memories.length === 0}
                />
              </div>

              {isLoading ? (
                <div className="flex flex-col gap-3" aria-busy="true" aria-label="Cargando el Armario">
                  <div className="h-32 rounded-lg bg-muted" />
                  <div className="h-32 rounded-lg bg-muted" />
                </div>
              ) : filtered.length === 0 ? (
                <div className="flex flex-col items-start gap-2 rounded-lg border border-dashed border-border p-6">
                  <Archive className="size-6 text-muted-foreground" aria-hidden="true" />
                  <p className="text-body font-semibold">
                    {memories.length === 0 ? 'El Armario está vacío' : 'Nada coincide con tu búsqueda'}
                  </p>
                  <p className="text-caption text-muted-foreground">
                    {memories.length === 0
                      ? 'Aquí llegan los recuerdos de baja relevancia. Todos los que restauraste están de vuelta en la memoria activa.'
                      : 'Prueba con otra palabra o con el id del recuerdo, por ejemplo m7.'}
                  </p>
                </div>
              ) : (
                <ul className="flex flex-col gap-3" aria-live="polite">
                  {filtered.map((memory) => (
                    <ArchiveMemoryCard key={memory.id} memory={memory} onRestore={onRestore} onPin={onPin} />
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
