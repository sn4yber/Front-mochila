import * as React from 'react';
import { ArrowUp, Loader2 } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export interface ProviderOptionView {
  readonly id: string;
  readonly label: string;
}

interface ChatComposerProps {
  disabled?: boolean;
  isSending?: boolean;
  tokenBudget?: number | null;
  providers?: readonly ProviderOptionView[];
  selectedProviderId?: string;
  placeholder?: string;
  helperText?: string;
  onChangeProvider?: (providerId: string) => void;
  onSend?: (message: string) => void | Promise<void>;
}

export function ChatComposer({
  disabled = false,
  isSending = false,
  tokenBudget = null,
  providers = [],
  selectedProviderId,
  placeholder = 'Escribe una pregunta...',
  helperText = 'Pendiente de conectar con el backend de MOCHILA.',
  onChangeProvider,
  onSend,
}: ChatComposerProps) {
  const [draft, setDraft] = React.useState('');

  const canSend = !disabled && !isSending && Boolean(onSend) && draft.trim().length > 0;

  const submit = async (event?: React.SyntheticEvent<HTMLFormElement>) => {
    event?.preventDefault();
    const trimmed = draft.trim();
    if (!canSend || !trimmed || !onSend) return;
    setDraft('');
    await onSend(trimmed);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void submit();
    }
  };

  return (
    <div className="shrink-0 border-t border-border/70 bg-background px-5 py-3.5">
      <form
        onSubmit={submit}
        className="mx-auto max-w-3xl rounded-2xl border border-border bg-background p-2.5 shadow-xs focus-within:border-indigo-300 focus-within:ring-2 focus-within:ring-indigo-100"
      >
        <textarea
          rows={2}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled || isSending}
          placeholder={placeholder}
          className="w-full resize-none bg-transparent px-2 py-1 text-sm text-foreground placeholder:text-muted-foreground outline-none disabled:cursor-not-allowed disabled:opacity-60"
        />

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex flex-wrap items-center gap-2">
            {providers.length > 0 && selectedProviderId && onChangeProvider && (
              <Select
                value={selectedProviderId}
                onValueChange={onChangeProvider}
                disabled={disabled || isSending}
              >
                <SelectTrigger className="h-7 w-40 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {providers.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {tokenBudget !== null && (
              <Badge variant="muted" className="h-7 px-2.5 text-[11px] font-normal">
                Presupuesto: {tokenBudget} tok
              </Badge>
            )}

            {providers.length === 0 && tokenBudget === null && (
              <span className="text-[11px] text-muted-foreground">{helperText}</span>
            )}
          </div>

          <Button
            type="submit"
            size="icon"
            disabled={!canSend}
            className="size-8 rounded-xl"
            aria-label="Enviar pregunta"
          >
            {isSending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <ArrowUp className="size-4" />
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
