import * as React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

import { answerWithoutModel } from '@/application/use-cases/answer-without-model.use-case';
import { buildPackingTrace, summarizePacking } from '@/application/use-cases/packing-trace.use-case';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { TooltipProvider } from '@/components/ui/tooltip';
import { container } from '@/core/di/container';
import type { DataSource, MochilaRepository } from '@/domain/repositories/mochila.repository';
import { ArchiveClosetView } from '@/features/archive/components/ArchiveClosetView';
import type { ChatTurnView } from '@/features/chat/components/ChatMessageList';
import { ChatPanel } from '@/features/chat/components/ChatPanel';
import type { PromptSuggestionView } from '@/features/chat/components/ChatWelcomeScreen';
import { CompareSection } from '@/features/compare/components/CompareSection';
import {
  TokenInspectorPanel,
  type InspectorTab,
} from '@/features/inspector/components/TokenInspectorPanel';
import { AppSidebar, type WorkspaceSection } from '@/features/workspace/components/AppSidebar';
import { MobileTabBar } from '@/features/workspace/components/MobileTabBar';
import { useMediaQuery } from '@/hooks/use-media-query';
import { BUDGET_PRESETS, useMochila } from '@/hooks/use-mochila';
import { plural } from '@/lib/format';

/** Escenarios de la bienvenida: al tocarlos se envía el texto de la pregunta. */
const SCENARIOS: ReadonlyArray<{ questionId: string; title: string; description: string }> = [
  { questionId: 'q1', title: 'Dato repetido', description: 'Dos recuerdos dicen lo mismo: mira cuál deja fuera la Mochila.' },
  { questionId: 'q2', title: 'Respuesta en varios recuerdos', description: 'La respuesta necesita dos recuerdos distintos a la vez.' },
  { questionId: 'q3', title: 'Recuerdo puente', description: 'El recuerdo útil apenas se parece a la pregunta.' },
  { questionId: 'q4', title: 'Restricción fijada', description: 'Una regla del Pasaporte entra siempre, quepa o no.' },
];

const TITLE_ID: Record<WorkspaceSection, string> = {
  chat: 'titulo-chat',
  archive: 'titulo-armario',
  compare: 'titulo-comparador',
};

interface MochilaWorkspaceProps {
  repository?: MochilaRepository;
}

export function MochilaWorkspace({ repository = container.mochilaRepository }: MochilaWorkspaceProps) {
  const mochila = useMochila(repository);
  const [section, setSection] = React.useState<WorkspaceSection>('chat');
  const [source, setSource] = React.useState<DataSource>(repository.dataSource);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [wideInspectorOpen, setWideInspectorOpen] = React.useState(true);
  const [narrowInspectorOpen, setNarrowInspectorOpen] = React.useState(false);
  const [inspectorTab, setInspectorTab] = React.useState<InspectorTab>('packed');

  const isWide = useMediaQuery('(min-width: 1280px)', true);
  const isLarge = useMediaQuery('(min-width: 1024px)', true);

  const isExample = repository.dataSource === 'example' && source === 'example';
  const showRealNotice = source === 'real' && repository.dataSource !== 'real';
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

  const suggestions: PromptSuggestionView[] = React.useMemo(() => {
    const questions = mochila.corpus?.questions ?? [];
    return SCENARIOS.flatMap((scenario) => {
      const question = questions.find((item) => item.id === scenario.questionId);
      return question
        ? [{ id: scenario.questionId, title: scenario.title, description: scenario.description, prompt: question.text }]
        : [];
    });
  }, [mochila.corpus]);

  const turnViews: ChatTurnView[] = React.useMemo(
    () =>
      mochila.turns.map((turn) => {
        const summary = summarizePacking(turn.packing);
        return {
          id: turn.id,
          number: turn.number,
          question: turn.question,
          answer: answerWithoutModel(turn.packing),
          inputTokens: turn.packing.usedTokens,
          outputTokens: turn.outputTokens,
          trace: {
            summary: `La Mochila empacó ${plural(summary.inCount, 'recuerdo', 'recuerdos')} · ${turn.packing.usedTokens} de ${turn.packing.budget} tokens`,
            steps: buildPackingTrace(turn.packing),
          },
        };
      }),
    [mochila.turns],
  );

  const sidebar = (
    <AppSidebar
      activeSection={section}
      source={source}
      isExample={isExample}
      hideNumbers={showRealNotice}
      sessions={
        mochila.corpus
          ? [
              {
                id: mochila.corpus.id,
                title: mochila.corpus.name,
                detail: `${plural(mochila.corpus.memories.length, 'recuerdo', 'recuerdos')} · ${plural(mochila.turns.length, 'turno', 'turnos')}`,
              },
            ]
          : []
      }
      activeSessionId={mochila.corpus?.id ?? null}
      passportItems={
        showRealNotice
          ? []
          : mochila.passport.map((memory) => ({ id: memory.id, summary: memory.text, tokens: memory.tokens }))
      }
      archivedCount={showRealNotice || mochila.status !== 'ready' ? null : mochila.archived.length}
      usedTokens={lastTurn?.packing.usedTokens ?? null}
      pinnedTokens={lastTurn?.packing.pinnedTokens ?? 0}
      tokenBudget={mochila.budget}
      budgetPresets={BUDGET_PRESETS}
      isLoading={mochila.status === 'loading'}
      onSelectSection={goTo}
      onChangeSource={setSource}
      onUnpinPassportItem={(id) => mochila.setPinned(id, false)}
      onChangeBudget={mochila.setBudget}
    />
  );

  const inspector = (
    <TokenInspectorPanel
      turn={mochila.selectedTurn}
      corpus={mochila.corpus}
      isExample={isExample}
      showRealNotice={showRealNotice}
      userReference={mochila.selectedTurn ? mochila.references[mochila.selectedTurn.id] : undefined}
      tab={inspectorTab}
      onTabChange={setInspectorTab}
      onTogglePin={mochila.setPinned}
      onSetReference={mochila.setReference}
      onUseExample={() => setSource('example')}
      reserveCloseSpace={!isWide}
    />
  );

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
              {mochila.status === 'error' && (
                <Button variant="ghost" size="sm" className="text-destructive" onClick={mochila.retry}>
                  <RefreshCw className="size-4" aria-hidden="true" />
                  Reintentar
                </Button>
              )}
            </div>
          )}

          {section === 'chat' && (
            <ChatPanel
              titleId={TITLE_ID.chat}
              corpusName={mochila.corpus?.name}
              turns={turnViews}
              suggestions={suggestions}
              selectedTurnId={mochila.selectedTurn?.id ?? null}
              tokenBudget={showRealNotice ? null : mochila.budget}
              isReady={mochila.status === 'ready'}
              isSending={mochila.isSending}
              isExample={isExample}
              showRealNotice={showRealNotice}
              inspectorOpen={inspectorOpen}
              onOpenMenu={() => setMenuOpen(true)}
              onToggleInspector={toggleInspector}
              onSelectTurn={mochila.selectTurn}
              onInspectTurn={inspectTurn}
              onSendMessage={mochila.ask}
              onUseExample={() => setSource('example')}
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
                archivedReason: memory.reason || 'Archivado: se guarda en el Armario sin borrarse',
              }))}
              isLoading={mochila.status === 'loading'}
              hasTurns={mochila.turns.length > 0}
              showRealNotice={showRealNotice}
              onOpenMenu={() => setMenuOpen(true)}
              onRestore={mochila.restore}
              onPin={mochila.pinFromArchive}
              onUseExample={() => setSource('example')}
            />
          )}

          {section === 'compare' && (
            <CompareSection
              titleId={TITLE_ID.compare}
              turn={mochila.selectedTurn}
              isExample={isExample}
              showRealNotice={showRealNotice}
              userReference={mochila.selectedTurn ? mochila.references[mochila.selectedTurn.id] : undefined}
              onOpenMenu={() => setMenuOpen(true)}
              onSetReference={mochila.setReference}
              onGoToChat={() => goTo('chat')}
              onUseExample={() => setSource('example')}
            />
          )}
          {!isLarge && (
            <MobileTabBar
              active={section}
              archivedCount={showRealNotice || mochila.status !== 'ready' ? null : mochila.archived.length}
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
              <SheetContent id="inspector" side="right" closeLabel="Cerrar el inspector" aria-describedby={undefined}>
                <SheetTitle className="sr-only">Inspector de la Mochila</SheetTitle>
                {inspector}
              </SheetContent>
            </Sheet>
          ))}
      </div>
    </TooltipProvider>
  );
}
