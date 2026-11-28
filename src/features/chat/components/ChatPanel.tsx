import { PanelRightClose, PanelRightOpen } from 'lucide-react';

import { RealDataNotice } from '@/components/common/RealDataNotice';
import { SampleStamp } from '@/components/common/SampleStamp';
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
import {
  ChatWelcomeScreen,
  type PromptSuggestionView,
} from '@/features/chat/components/ChatWelcomeScreen';
import { SectionHeader } from '@/features/workspace/components/SectionHeader';

interface ChatPanelProps {
  titleId: string;
  corpusName?: string;
  turns: readonly ChatTurnView[];
  suggestions: readonly PromptSuggestionView[];
  selectedTurnId: string | null;
  tokenBudget: number | null;
  isReady: boolean;
  isSending: boolean;
  isExample: boolean;
  showRealNotice: boolean;
  inspectorOpen: boolean;
  onOpenMenu: () => void;
  onToggleInspector: () => void;
  onSelectTurn: (turnId: string) => void;
  onInspectTurn: (turnId: string) => void;
  onSendMessage: (message: string) => void | Promise<void>;
  onUseExample: () => void;
}

export function ChatPanel({
  titleId,
  corpusName,
  turns,
  suggestions,
  selectedTurnId,
  tokenBudget,
  isReady,
  isSending,
  isExample,
  showRealNotice,
  inspectorOpen,
  onOpenMenu,
  onToggleInspector,
  onSelectTurn,
  onInspectTurn,
  onSendMessage,
  onUseExample,
}: ChatPanelProps) {
  const turnSelect =
    turns.length > 0 && !showRealNotice ? (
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
        subtitle={corpusName ? `Memoria: ${corpusName}` : undefined}
        onOpenMenu={onOpenMenu}
        actions={
          <>
            {/* En 1280 px el inspector ya muestra el sello; aquí solo cuando hay espacio. */}
            {isExample && !showRealNotice && (
              <SampleStamp className="hidden min-h-11 px-3 md:inline-flex xl:hidden 2xl:inline-flex" />
            )}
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
          {isExample && <SampleStamp className="min-h-11 px-3" />}
        </div>
      )}

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {showRealNotice ? (
          <div className="mx-auto max-w-3xl p-4 sm:p-6">
            <RealDataNotice onUseExample={onUseExample} />
          </div>
        ) : turns.length === 0 ? (
          <ChatWelcomeScreen
            suggestions={suggestions}
            disabled={!isReady || isSending}
            onSelectSuggestion={(prompt) => void onSendMessage(prompt)}
          />
        ) : (
          <ChatMessageList
            turns={turns}
            selectedTurnId={selectedTurnId}
            isSending={isSending}
            onInspectTurn={onInspectTurn}
          />
        )}
      </div>

      {!showRealNotice && (
        <ChatComposer
          disabled={!isReady}
          isSending={isSending}
          tokenBudget={tokenBudget}
          onSend={onSendMessage}
        />
      )}
    </section>
  );
}
