import { Backpack, GitCompareArrows, Layers } from 'lucide-react';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function TokenInspectorPanel() {
  return (
    <aside className="flex h-full w-80 shrink-0 flex-col border-l border-border/80 bg-sidebar xl:w-96">
      <div className="flex h-14 shrink-0 items-center gap-2 border-b border-border/80 px-4">
        <Layers className="size-4 text-indigo-600" />
        <h2 className="text-xs font-semibold tracking-tight text-foreground">
          Visualizador de Tokens
        </h2>
      </div>

      <Tabs defaultValue="packed" className="flex min-h-0 flex-1 flex-col gap-0">
        <div className="shrink-0 px-3.5 pt-3">
          <TabsList>
            <TabsTrigger value="packed">Mochila</TabsTrigger>
            <TabsTrigger value="discarded">Descartados</TabsTrigger>
            <TabsTrigger value="compare" className="gap-1">
              <GitCompareArrows className="size-3" />
              Top-K
            </TabsTrigger>
          </TabsList>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
          <TabsContent value="packed" className="mt-0 flex flex-col items-center justify-center">
            <div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-muted text-muted-foreground">
              <Backpack className="size-5" />
            </div>
            <p className="text-xs font-semibold text-foreground">Sin recuerdos empacados</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Aqui se visualizaran los tokens por recuerdo (entrada y salida separadas) cuando el
              backend responda.
            </p>
          </TabsContent>

          <TabsContent value="discarded" className="mt-0 flex flex-col items-center justify-center">
            <p className="text-xs font-semibold text-foreground">Sin descartes registrados</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Aqui apareceran los recuerdos descartados junto con su razon.
            </p>
          </TabsContent>

          <TabsContent value="compare" className="mt-0 flex flex-col items-center justify-center">
            <p className="text-xs font-semibold text-foreground">Top-K vs MOCHILA</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Aqui se mostrara la comparativa de tokens y exactitud frente a Top-K cuando el
              backend exponga las metricas.
            </p>
          </TabsContent>
        </div>
      </Tabs>
    </aside>
  );
}
