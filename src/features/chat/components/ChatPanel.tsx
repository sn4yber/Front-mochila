import * as React from 'react';
import { ArrowUp, Backpack, PanelRightClose, PanelRightOpen } from 'lucide-react';

import { Button } from '@/components/ui/button';

interface ChatPanelProps {
  inspectorOpen: boolean;
  onToggleInspector: () => void;
}

export function ChatPanel({ inspectorOpen, onToggleInspector }: ChatPanelProps) {
  const [draft, setDraft] = React.useState('');

  const handleSubmit = (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
  };

  return (
    <section className="flex h-full min-w-0 flex-1 flex-col bg-background">
      {/* Cabecera */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border/80 px-5">
        <h1 className="truncate text-sm font-semibold text-foreground">Chat</h1>

        <Button
          variant="ghost"
          size="sm"
          onClick={onToggleInspector}
          className="gap-1.5 text-xs text-muted-foreground hover:text-foreground"
        >
          {inspectorOpen ? (
            <>
              <PanelRightClose className="size-4" />
              <span className="hidden md:inline">Ocultar inspector</span>
            </>
          ) : (
            <>
              <PanelRightOpen className="size-4" />
              <span className="hidden md:inline">Inspector Mochila</span>
            </>
          )}
        </Button>
      </header>

      {/* Estado vacio */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
        <div className="flex items-center justify-center gap-3">
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Empaca tu contexto con
          </h2>
          <span className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-3 py-1.5 text-2xl font-bold text-white shadow-xs sm:text-3xl">
            <Backpack className="size-6" />
            MOCHILA
          </span>
        </div>

        <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground">
          Interfaz lista para conectarse al backend de MOCHILA. Aqui se mostrara la conversacion y
          los pasos de seleccion de memoria antes de cada respuesta.
        </p>
      </div>

      {/* Composer */}
      <div className="shrink-0 border-t border-border/70 bg-background px-5 py-3.5">
        <form
          onSubmit={handleSubmit}
          className="mx-auto max-w-3xl rounded-2xl border border-border bg-background p-2.5 shadow-xs focus-within:border-indigo-300 focus-within:ring-2 focus-within:ring-indigo-100"
        >
          <textarea
            rows={2}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Escribe una pregunta... (pendiente de conectar al backend)"
            className="w-full resize-none bg-transparent px-2 py-1 text-sm text-foreground placeholder:text-muted-foreground outline-none"
          />

          <div className="mt-2 flex items-center justify-between gap-2 px-1">
            <span className="text-[11px] text-muted-foreground">
              Backend pendiente de integracion
            </span>
            <Button
              type="submit"
              size="icon"
              disabled
              className="size-8 rounded-xl"
              aria-label="Enviar pregunta"
            >
              <ArrowUp className="size-4" />
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
