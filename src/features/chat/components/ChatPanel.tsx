import { Loader2, PanelRightClose, PanelRightOpen, RefreshCw } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ChatComposer } from '@/features/chat/components/ChatComposer';
import { ChatMessageList, type ChatTurnView } from '@/features/chat/components/ChatMessageList';
import { ChatWelcomeScreen } from '@/features/chat/components/ChatWelcomeScreen';
import { SectionHeader } from '@/features/workspace/components/SectionHeader';
import type { WorkspaceSection } from '@/features/workspace/components/AppSidebar';
import type { LoadStatus } from '@/hooks/use-mochila';

interface ChatPanelProps {
  titleId: string;
  modelo: string;
  status: LoadStatus;
  turns: readonly ChatTurnView[];
  selectedTurnId: string | null;
  tokenBudget: number | null;
  isSending: boolean;
  isComparing: boolean;
  inspectorOpen: boolean;
  onOpenMenu: () => void;
  onToggleInspector: () => void;
  onSelectTurn: (turnId: string) => void;
  onInspectTurn: (turnId: string) => void;
  onCompareTurn: (turnId: string, question: string) => void;
  onNavigateSection: (section: WorkspaceSection) => void;
  onSendMessage: (message: string) => void | Promise<void>;
  onRetry: () => void;
}

export function ChatPanel({
  titleId,
  modelo,
  status,
  turns,
  selectedTurnId,
  tokenBudget,
  isSending,
  isComparing,
  inspectorOpen,
  onOpenMenu,
  onToggleInspector,
  onSelectTurn,
  onInspectTurn,
  onCompareTurn,
  onNavigateSection,
  onSendMessage,
  onRetry,
}: ChatPanelProps) {
  const turnSelect =
    turns.length > 0 ? (
      <Select value={selectedTurnId ?? undefined} onValueChange={onSelectTurn}>
        <SelectTrigger className="w-full sm:w-44" aria-label="Turno activo en el inspector">
          <SelectValue placeholder="Turno activo" />
        </SelectTrigger>
        <SelectContent>
          {turns.map((turn) => (
            <SelectItem key={turn.id} value={turn.id}>
              Turno {turn.number}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    ) : null;

  return (
    <section aria-labelledby={titleId} className="flex h-full min-h-0 min-w-0 flex-1 flex-col bg-background">
      <SectionHeader
        title="Chat"
        titleId={titleId}
        subtitle={modelo ? `Vista general · ${modelo}` : 'Vista general'}
        onOpenMenu={onOpenMenu}
        actions={
          <>
            {turnSelect && <div className="hidden sm:block">{turnSelect}</div>}
            <Button
              variant="outline"
              size="icon"
              className="xl:w-auto xl:px-3"
              onClick={onToggleInspector}
              aria-expanded={inspectorOpen}
              aria-controls="inspector"
              aria-label={inspectorOpen ? 'Cerrar el inspector' : 'Abrir el inspector'}
            >
              {inspectorOpen ? (
                <PanelRightClose className="size-5" aria-hidden="true" />
              ) : (
                <PanelRightOpen className="size-5" aria-hidden="true" />
              )}
              <span className="hidden text-caption xl:inline">Inspector</span>
            </Button>
          </>
        }
      />

      {turnSelect && (
        <div className="flex items-center gap-3 border-b border-border px-4 py-2 sm:hidden">
          <div className="flex-1">{turnSelect}</div>
        </div>
      )}

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {status === 'loading' ? (
          <div className="mx-auto flex max-w-3xl flex-col items-start gap-3 px-4 py-10 sm:px-6">
            <div className="flex items-center gap-2 text-body font-semibold">
              <Loader2 className="size-5 motion-safe:animate-spin text-primary" aria-hidden="true" />
              Conectando con el servidor de MEMO…
            </div>
            <p className="max-w-prose text-caption text-muted-foreground">
              Si el servicio en Render estaba en reposo, la primera carga puede tardar unos
              segundos en despertar.
            </p>
          </div>
        ) : status === 'error' ? (
          <div className="mx-auto flex max-w-3xl flex-col items-start gap-3 px-4 py-10 sm:px-6">
            <p className="text-body font-semibold">No se pudo conectar con el servidor</p>
            <p className="max-w-prose text-caption text-muted-foreground">
              Verifica que el backend esté activo o vuelve a intentar en unos segundos.
            </p>
            <Button variant="outline" onClick={onRetry}>
              <RefreshCw className="size-4" aria-hidden="true" />
              Reintentar conexión
            </Button>
          </div>
        ) : turns.length === 0 ? (
          <ChatWelcomeScreen onNavigate={onNavigateSection} />
        ) : (
          <ChatMessageList
            turns={turns}
            selectedTurnId={selectedTurnId}
            isSending={isSending}
            isComparing={isComparing}
            onInspectTurn={onInspectTurn}
            onCompareTurn={onCompareTurn}
          />
        )}
      </div>

      <ChatComposer
        disabled={status !== 'ready'}
        isSending={isSending}
        tokenBudget={status === 'ready' ? tokenBudget : null}
        onSend={onSendMessage}
      />
    </section>
  );
}
