import * as React from 'react';
import { AlertCircle, RefreshCw, X } from 'lucide-react';

import { buildPackingTrace, summarizePacking } from '@/application/use-cases/packing-trace.use-case';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { TooltipProvider } from '@/components/ui/tooltip';
import { container } from '@/core/di/container';
import type { ContextCompressorRepository } from '@/domain/repositories/context-compressor.repository';
import type { MochilaRepository } from '@/domain/repositories/mochila.repository';
import { ArchiveClosetView } from '@/features/archive/components/ArchiveClosetView';
import type { ChatTurnView } from '@/features/chat/components/ChatMessageList';
import { ChatPanel } from '@/features/chat/components/ChatPanel';
import { CompareSection } from '@/features/compare/components/CompareSection';
import { ContextCompressorView } from '@/features/context/components/ContextCompressorView';
import {
  TokenInspectorPanel,
  type InspectorTab,
} from '@/features/inspector/components/TokenInspectorPanel';
import { AppSidebar, type WorkspaceSection } from '@/features/workspace/components/AppSidebar';
import { MobileTabBar } from '@/features/workspace/components/MobileTabBar';
import { useContextCompressor } from '@/hooks/use-context-compressor';
import { useMediaQuery } from '@/hooks/use-media-query';
import { useMochila } from '@/hooks/use-mochila';
import { plural } from '@/lib/format';

const TITLE_ID: Record<WorkspaceSection, string> = {
  chat: 'titulo-chat',
  archive: 'titulo-armario',
  compare: 'titulo-comparador',
  context: 'titulo-compresor',
};

const SECTION_PATH: Record<WorkspaceSection, string> = {
  chat: '/',
  archive: '/armario',
  compare: '/comparar',
  context: '/contexto',
};

interface MochilaWorkspaceProps {
  initialSection?: WorkspaceSection;
  repository?: MochilaRepository;
  compressorRepository?: ContextCompressorRepository;
}

export function MochilaWorkspace({
  initialSection = 'chat',
  repository = container.mochilaRepository,
  compressorRepository = container.contextCompressorRepository,
}: MochilaWorkspaceProps) {
  const mochila = useMochila(repository);
  const compressor = useContextCompressor(compressorRepository);

  const [section, setSection] = React.useState<WorkspaceSection>(initialSection);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [wideInspectorOpen, setWideInspectorOpen] = React.useState(true);
  const [narrowInspectorOpen, setNarrowInspectorOpen] = React.useState(false);
  const [inspectorTab, setInspectorTab] = React.useState<InspectorTab>('packed');

  const isWide = useMediaQuery('(min-width: 1280px)', true);
  const isLarge = useMediaQuery('(min-width: 1024px)', true);

  const inspectorOpen = isWide ? wideInspectorOpen : narrowInspectorOpen;
  const lastTurn = mochila.turns.at(-1) ?? null;

  // Al cambiar de sección, el foco pasa al título (no en la primera carga).
  const firstRender = React.useRef(true);
  React.useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    document.getElementById(TITLE_ID[section])?.focus();
  }, [section]);

  React.useEffect(() => {
    if (isLarge) setMenuOpen(false);
  }, [isLarge]);

  const goTo = (next: WorkspaceSection) => {
    setSection(next);
    setMenuOpen(false);
    if (typeof window !== 'undefined' && window.location.pathname !== SECTION_PATH[next]) {
      window.history.replaceState(null, '', SECTION_PATH[next]);
    }
  };

  const toggleInspector = () => {
    if (isWide) setWideInspectorOpen((open) => !open);
    else setNarrowInspectorOpen((open) => !open);
  };

  const inspectTurn = (turnId: string) => {
    mochila.selectTurn(turnId);
    if (isWide) setWideInspectorOpen(true);
    else setNarrowInspectorOpen(true);
  };

  const handleCompareTurn = (turnId: string, question: string) => {
    const existing = mochila.turns.find((t) => t.id === turnId);
    mochila.selectTurn(turnId);
    setInspectorTab('compare');
    if (isWide) setWideInspectorOpen(true);
    else setNarrowInspectorOpen(true);
    if (!existing?.comparison) {
      void mochila.compareMessage(question, turnId);
    }
  };

  const handleCompareInSection = async (message: string, attachToTurnId?: string) => {
    await mochila.compareMessage(message, attachToTurnId);
  };

  const turnViews: ChatTurnView[] = React.useMemo(
    () =>
      mochila.turns.map((turn) => {
        const summary = summarizePacking(turn.packing);
        return {
          id: turn.id,
          number: turn.number,
          question: turn.question,
          answer: turn.answer,
          tokens: turn.tokens,
          changes: turn.changes,
          compression: turn.compression,
          profileChanged: turn.profileChanged,
          hasComparison: turn.comparison !== null,
          trace: {
            summary:
              summary.inCount === 0
                ? 'Sin notas empacadas en este turno'
                : `MEMO llevó ${plural(summary.inCount, 'nota', 'notas')} · ~${turn.packing.usedTokens} de ${turn.packing.budget} tokens`,
            steps: buildPackingTrace(turn.packing),
          },
        };
      }),
    [mochila.turns],
  );

  const sidebar = (
    <AppSidebar
      activeSection={section}
      modelo={mochila.modelo}
      profile={mochila.profile}
      totalMemories={mochila.memories.length}
      turnCount={mochila.turns.length}
      passportItems={mochila.passport.map((memory) => ({
        id: memory.id,
        summary: memory.text,
        tokens: memory.tokens,
      }))}
      archivedCount={mochila.status === 'ready' ? mochila.archived.length : null}
      usedTokens={lastTurn?.packing.usedTokens ?? null}
      pinnedTokens={lastTurn?.packing.pinnedTokens ?? 0}
      tokenBudget={mochila.budget}
      isLoading={mochila.status === 'loading'}
      isClearing={mochila.isClearing}
      onSelectSection={goTo}
      onUnpinPassportItem={(id) => void mochila.togglePin(id)}
      onClearAll={mochila.clearAll}
    />
  );

  const inspector = (
    <TokenInspectorPanel
      turn={mochila.selectedTurn}
      allMemories={mochila.memories}
      tab={inspectorTab}
      isComparing={mochila.isComparing}
      mutatingMemoryId={mochila.mutatingMemoryId}
      onTabChange={setInspectorTab}
      onTogglePin={(id) => void mochila.togglePin(id)}
      onArchive={(id) => void mochila.archive(id)}
      onRestore={(id) => void mochila.restore(id)}
      onCompareTurn={handleCompareTurn}
      reserveCloseSpace={!isWide}
    />
  );

  const activeComparison = mochila.lastComparison ?? mochila.selectedTurn?.comparison ?? null;

  return (
    <TooltipProvider>
      <div className="flex h-dvh w-full overflow-hidden bg-background text-foreground">
        {isLarge ? (
          <aside aria-label="Menú de Memo" className="flex h-full w-72 shrink-0 border-r border-border">
            {sidebar}
          </aside>
        ) : (
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetContent side="left" closeLabel="Cerrar el menú" aria-describedby={undefined}>
              <SheetTitle className="sr-only">Menú de Memo</SheetTitle>
              {sidebar}
            </SheetContent>
          </Sheet>
        )}

        <main className="flex min-w-0 flex-1 flex-col">
          {mochila.error && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-2 border-b border-destructive/40 bg-destructive-soft px-4 py-2 text-caption text-destructive"
            >
              <p className="flex items-center gap-2">
                <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
                {mochila.error}
              </p>
              <div className="flex items-center gap-1">
                {mochila.status === 'error' && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive"
                    onClick={() => void mochila.refreshState()}
                  >
                    <RefreshCw className="size-4" aria-hidden="true" />
                    Reintentar
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8 text-destructive"
                  onClick={mochila.clearError}
                  aria-label="Cerrar aviso de error"
                >
                  <X className="size-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          )}

          {section === 'chat' && (
            <ChatPanel
              titleId={TITLE_ID.chat}
              modelo={mochila.modelo}
              status={mochila.status}
              turns={turnViews}
              selectedTurnId={mochila.selectedTurn?.id ?? null}
              tokenBudget={mochila.status === 'ready' ? mochila.budget : null}
              isSending={mochila.isSending}
              isComparing={mochila.isComparing}
              inspectorOpen={inspectorOpen}
              onOpenMenu={() => setMenuOpen(true)}
              onToggleInspector={toggleInspector}
              onSelectTurn={mochila.selectTurn}
              onInspectTurn={inspectTurn}
              onCompareTurn={handleCompareTurn}
              onNavigateSection={goTo}
              onSendMessage={mochila.ask}
              onRetry={() => void mochila.refreshState()}
            />
          )}

          {section === 'archive' && (
            <ArchiveClosetView
              titleId={TITLE_ID.archive}
              memories={mochila.archived.map((memory) => ({
                id: memory.id,
                content: memory.text,
                source: memory.source,
                tokens: memory.tokens,
                archivedReason:
                  memory.reason || 'Archivado: se guarda en el Armario sin borrarse',
              }))}
              isLoading={mochila.status === 'loading'}
              mutatingMemoryId={mochila.mutatingMemoryId}
              onOpenMenu={() => setMenuOpen(true)}
              onRestore={(id) => void mochila.restore(id)}
              onPin={(id) => void mochila.pinFromArchive(id)}
            />
          )}

          {section === 'compare' && (
            <CompareSection
              titleId={TITLE_ID.compare}
              selectedTurn={mochila.selectedTurn}
              comparison={activeComparison}
              isReady={mochila.status === 'ready'}
              isComparing={mochila.isComparing}
              onOpenMenu={() => setMenuOpen(true)}
              onRunCompare={handleCompareInSection}
              onGoToChat={() => goTo('chat')}
            />
          )}

          {section === 'context' && (
            <ContextCompressorView
              titleId={TITLE_ID.context}
              compression={compressor.compression}
              qaComparison={compressor.qaComparison}
              isCompressing={compressor.isCompressing}
              isAsking={compressor.isAsking}
              error={compressor.error}
              onOpenMenu={() => setMenuOpen(true)}
              onCompress={compressor.compress}
              onAsk={compressor.ask}
              onReset={compressor.reset}
            />
          )}

          {!isLarge && (
            <MobileTabBar
              active={section}
              archivedCount={mochila.status === 'ready' ? mochila.archived.length : null}
              onSelect={goTo}
            />
          )}
        </main>

        {section === 'chat' &&
          (isWide ? (
            wideInspectorOpen && (
              <div id="inspector" className="flex h-full w-96 shrink-0 border-l border-border">
                {inspector}
              </div>
            )
          ) : (
            <Sheet open={narrowInspectorOpen} onOpenChange={setNarrowInspectorOpen}>
              <SheetContent
                id="inspector"
                side="right"
                closeLabel="Cerrar el inspector"
                aria-describedby={undefined}
              >
                <SheetTitle className="sr-only">Inspector de la Mochila</SheetTitle>
                {inspector}
              </SheetContent>
            </Sheet>
          ))}
      </div>
    </TooltipProvider>
  );
}
