import { Archive } from 'lucide-react';

import { Card, CardContent } from '@/components/ui/card';

export function ArchiveClosetView() {
  return (
    <section className="flex h-full min-w-0 flex-1 flex-col bg-background">
      <header className="flex h-14 shrink-0 items-center border-b border-border/80 px-6">
        <h1 className="text-sm font-semibold tracking-tight text-foreground">
          Armario de Memoria (Archivo)
        </h1>
      </header>

      <div className="flex flex-1 items-center justify-center p-6">
        <Card className="w-full max-w-md border-dashed py-10 text-center">
          <CardContent className="flex flex-col items-center gap-2">
            <div className="flex size-10 items-center justify-center rounded-xl bg-muted text-muted-foreground">
              <Archive className="size-5" />
            </div>
            <p className="text-sm font-semibold text-foreground">Armario vacio</p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Cuando se conecte el backend, los recuerdos archivados sin borrar apareceran aqui para
              inspeccionarlos o restaurarlos.
            </p>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
