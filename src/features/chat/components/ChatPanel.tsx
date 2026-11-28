import { PanelRightClose, PanelRightOpen } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  ChatComposer,
  type ProviderOptionView,
} from '@/features/chat/components/ChatComposer';
import {
  ChatMessageList,
  type ChatMessageView,
} from '@/features/chat/components/ChatMessageList';
import {
  ChatWelcomeScreen,
  type PromptSuggestionView,
} from '@/features/chat/components/ChatWelcomeScreen';

export interface TurnOptionView {
  readonly id: string;
  readonly label: string;
}

interface ChatPanelProps {
  sessionTitle?: string;
  messages?: readonly ChatMessageView[];
  suggestions?: readonly PromptSuggestionView[];
  turns?: readonly TurnOptionView[];
  selectedTurnId?: string | null;
  providers?: readonly ProviderOptionView[];
  selectedProviderId?: string;
  tokenBudget?: number | null;
  isConnected?: boolean;
  isSending?: boolean;
  inspectorOpen: boolean;
  onToggleInspector: () => void;
  onSelectTurn?: (turnId: string) => void;
  onChangeProvider?: (providerId: string) => void;
  onSendMessage?: (message: string) => void | Promise<void>;
}

export function ChatPanel({
  sessionTitle = 'Chat',
  messages = [],
  suggestions = [],
  turns = [],
  selectedTurnId = null,
  providers = [],
  selectedProviderId,
  tokenBudget = null,
  isConnected = false,
  isSending = false,
  inspectorOpen,
  onToggleInspector,
  onSelectTurn,
  onChangeProvider,
  onSendMessage,
}: ChatPanelProps) {
  return (
    <section className="flex h-full min-w-0 flex-1 flex-col bg-background">
      {/* Cabecera superior con selector de turno activo y toggle de inspector */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border/80 px-5 pl-14 lg:pl-5">
        <div className="flex min-w-0 items-center gap-3">
          <h1 className="truncate text-sm font-semibold text-foreground">{sessionTitle}</h1>

          {turns.length > 0 && onSelectTurn && (
            <Select
              value={selectedTurnId ?? undefined}
              onValueChange={onSelectTurn}
            >
              <SelectTrigger className="h-7 w-36 text-xs" aria-label="Selector de turno activo">
                <SelectValue placeholder="Turno activo" />
              </SelectTrigger>
              <SelectContent>
                {turns.map((turn) => (
                  <SelectItem key={turn.id} value={turn.id}>
                    {turn.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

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

      {/* Area central: bienvenida o conversacion */}
      <ScrollArea className="flex-1">
        {messages.length === 0 ? (
          <ChatWelcomeScreen
            suggestions={suggestions}
            disabled={!isConnected || isSending}
            onSelectSuggestion={onSendMessage}
          />
        ) : (
          <ChatMessageList
            messages={messages}
            selectedTurnId={selectedTurnId}
            isSending={isSending}
            onSelectTurn={onSelectTurn}
          />
        )}
      </ScrollArea>

      {/* Composer inferior */}
      <ChatComposer
        disabled={!isConnected}
        isSending={isSending}
        tokenBudget={tokenBudget}
        providers={providers}
        selectedProviderId={selectedProviderId}
        onChangeProvider={onChangeProvider}
        onSend={onSendMessage}
      />
    </section>
  );
}
