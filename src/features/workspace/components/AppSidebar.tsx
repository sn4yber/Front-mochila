import {
  Archive,
  Backpack,
  GitCompareArrows,
  MessageSquare,
  MessageSquarePlus,
  Pin,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

export type WorkspaceSection = 'chat' | 'archive' | 'compare';

interface AppSidebarProps {
  activeSection: WorkspaceSection;
  onSelectSection: (section: WorkspaceSection) => void;
}

export function AppSidebar({ activeSection, onSelectSection }: AppSidebarProps) {
  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-border/80 bg-sidebar text-sidebar-foreground">
      {/* Marca */}
      <div className="flex items-center justify-between px-4 py-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-xs">
            <Backpack className="size-4" />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-tight">MOCHILA</p>
            <p className="text-[11px] text-muted-foreground">Memoria y Tokens</p>
          </div>
        </div>
        <Badge variant="muted" className="text-[10px]">
          Sin API
        </Badge>
      </div>

      {/* Navegacion */}
      <div className="space-y-1 px-3 pb-3">
        <Button
          variant="outline"
          size="sm"
          className="mb-2 w-full justify-start gap-2 bg-background font-medium shadow-2xs"
          onClick={() => onSelectSection('chat')}
        >
          <MessageSquarePlus className="size-4 text-muted-foreground" />
          Nuevo chat
        </Button>

        <button
          type="button"
          onClick={() => onSelectSection('chat')}
          className={cn(
            'flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer',
            activeSection === 'chat'
              ? 'bg-accent text-foreground'
              : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
          )}
        >
          <MessageSquare className="size-3.5" />
          Chat + Mochila
        </button>

        <button
          type="button"
          onClick={() => onSelectSection('archive')}
          className={cn(
            'flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer',
            activeSection === 'archive'
              ? 'bg-accent text-foreground'
              : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
          )}
        >
          <Archive className="size-3.5" />
          Armario (Archivo)
        </button>

        <button
          type="button"
          onClick={() => onSelectSection('compare')}
          className={cn(
            'flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer',
            activeSection === 'compare'
              ? 'bg-accent text-foreground'
              : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
          )}
        >
          <GitCompareArrows className="size-3.5" />
          Top-K vs Mochila
        </button>
      </div>

      <Separator />

      {/* Secciones listas para datos del backend */}
      <ScrollArea className="flex-1 px-3 py-3">
        <div className="mb-5">
          <div className="mb-2 flex items-center gap-1.5 px-1">
            <Pin className="size-3 text-muted-foreground" />
            <span className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              Pasaporte (Fijados)
            </span>
          </div>
          <div className="rounded-lg border border-dashed border-border/80 px-3 py-3 text-xs text-muted-foreground">
            Los recuerdos protegidos del backend apareceran aqui.
          </div>
        </div>

        <div>
          <div className="mb-2 px-1">
            <span className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              Conversaciones
            </span>
          </div>
          <div className="rounded-lg border border-dashed border-border/80 px-3 py-3 text-xs text-muted-foreground">
            Aun no hay sesiones cargadas.
          </div>
        </div>
      </ScrollArea>

      {/* Tarjeta de presupuesto lista para datos del backend */}
      <div className="border-t border-border/80 p-3">
        <div className="rounded-xl border border-border/80 bg-background p-3 shadow-2xs">
          <p className="text-xs font-semibold text-foreground">Presupuesto de tokens</p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            Esperando configuracion del backend.
          </p>
        </div>
      </div>
    </aside>
  );
}
