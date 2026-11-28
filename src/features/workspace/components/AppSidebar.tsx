import {
  Archive,
  Backpack,
  GitCompareArrows,
  MessageSquare,
  MessageSquarePlus,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  ChatSessionList,
  type ChatSessionItemView,
} from '@/features/workspace/components/ChatSessionList';
import {
  PassportSection,
  type PassportMemoryView,
} from '@/features/workspace/components/PassportSection';
import { TokenBudgetCard } from '@/features/workspace/components/TokenBudgetCard';
import { cn } from '@/lib/utils';

export type WorkspaceSection = 'chat' | 'archive' | 'compare';

interface AppSidebarProps {
  activeSection: WorkspaceSection;
  connectionLabel?: string;
  isConnected?: boolean;
  sessions?: readonly ChatSessionItemView[];
  activeSessionId?: string | null;
  passportItems?: readonly PassportMemoryView[];
  archivedCount?: number | null;
  usedTokens?: number | null;
  tokenBudget?: number | null;
  budgetPresets?: readonly number[];
  isLoadingSessions?: boolean;
  isLoadingPassport?: boolean;
  onSelectSection: (section: WorkspaceSection) => void;
  onNewChat?: () => void;
  onSelectSession?: (sessionId: string) => void;
  onUnpinPassportItem?: (id: string) => void;
  onAddPassportItem?: () => void;
  onChangeBudget?: (nextBudget: number) => void;
}

export function AppSidebar({
  activeSection,
  connectionLabel = 'Sin API',
  isConnected = false,
  sessions = [],
  activeSessionId = null,
  passportItems = [],
  archivedCount = null,
  usedTokens = null,
  tokenBudget = null,
  budgetPresets = [],
  isLoadingSessions = false,
  isLoadingPassport = false,
  onSelectSection,
  onNewChat,
  onSelectSession,
  onUnpinPassportItem,
  onAddPassportItem,
  onChangeBudget,
}: AppSidebarProps) {
  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-border/80 bg-sidebar text-sidebar-foreground">
      {/* Cabecera de marca */}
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
        <Badge variant={isConnected ? 'packed' : 'muted'} className="text-[10px]">
          {connectionLabel}
        </Badge>
      </div>

      {/* Navegacion principal */}
      <nav aria-label="Navegacion principal" className="space-y-1 px-3 pb-3">
        <Button
          variant="outline"
          size="sm"
          className="mb-2 w-full justify-start gap-2 bg-background font-medium shadow-2xs"
          onClick={() => {
            onNewChat?.();
            onSelectSection('chat');
          }}
        >
          <MessageSquarePlus className="size-4 text-muted-foreground" />
          Nuevo chat
        </Button>

        <button
          type="button"
          onClick={() => onSelectSection('chat')}
          className={cn(
            'flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer',
            activeSection === 'chat'
              ? 'bg-accent text-foreground'
              : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
          )}
        >
          <span className="flex items-center gap-2">
            <MessageSquare className="size-3.5" />
            Chat + Mochila
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectSection('archive')}
          className={cn(
            'flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer',
            activeSection === 'archive'
              ? 'bg-accent text-foreground'
              : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
          )}
        >
          <span className="flex items-center gap-2">
            <Archive className="size-3.5" />
            Armario (Archivo)
          </span>
          {archivedCount !== null && (
            <Badge variant="muted" className="h-5 px-1.5 text-[10px]">
              {archivedCount}
            </Badge>
          )}
        </button>

        <button
          type="button"
          onClick={() => onSelectSection('compare')}
          className={cn(
            'flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer',
            activeSection === 'compare'
              ? 'bg-accent text-foreground'
              : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
          )}
        >
          <span className="flex items-center gap-2">
            <GitCompareArrows className="size-3.5" />
            Top-K vs Mochila
          </span>
        </button>
      </nav>

      <Separator />

      {/* Pasaporte + Lista de chats */}
      <ScrollArea className="flex-1 px-3 py-3">
        <PassportSection
          items={passportItems}
          isLoading={isLoadingPassport}
          onUnpin={onUnpinPassportItem}
          onAdd={onAddPassportItem}
        />

        <ChatSessionList
          sessions={sessions}
          activeSessionId={activeSessionId}
          isLoading={isLoadingSessions}
          onSelectSession={(sessionId) => {
            onSelectSession?.(sessionId);
            onSelectSection('chat');
          }}
        />
      </ScrollArea>

      {/* Tarjeta de presupuesto de tokens */}
      <div className="border-t border-border/80 p-3">
        <TokenBudgetCard
          usedTokens={usedTokens}
          budget={tokenBudget}
          presets={budgetPresets}
          disabled={!isConnected}
          onChangeBudget={onChangeBudget}
        />
      </div>
    </aside>
  );
}
