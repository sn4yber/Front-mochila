import * as React from 'react';
import { ArrowUp, Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { formatTokens } from '@/lib/format';

interface ChatComposerProps {
  disabled?: boolean;
  isSending?: boolean;
  tokenBudget?: number | null;
  placeholder?: string;
  helperText?: string;
  onSend?: (message: string) => void | Promise<void>;
}

export function ChatComposer({
  disabled = false,
  isSending = false,
  tokenBudget = null,
  placeholder = 'Escribe una pregunta sobre las bases del hackathon',
  helperText = 'Sin modelo conectado: la Mochila empaca y te muestra qué llevaría.',
  onSend,
}: ChatComposerProps) {
  const [draft, setDraft] = React.useState('');
  const helperId = React.useId();

  const canSend = !disabled && !isSending && Boolean(onSend) && draft.trim().length > 0;

  const submit = async (event?: React.SyntheticEvent<HTMLFormElement>) => {
    event?.preventDefault();
    const trimmed = draft.trim();
    if (!canSend || !trimmed || !onSend) return;
    setDraft('');
    await onSend(trimmed);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void submit();
    }
  };

  return (
    <div className="shrink-0 border-t border-border bg-background px-4 pt-3 pb-3 sm:px-6 lg:pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <form
        onSubmit={submit}
        className="mx-auto flex max-w-3xl items-end gap-2 rounded-lg border border-input bg-background p-2 transition-[border-color] duration-150 ease-standard focus-within:border-primary"
      >
        <label className="sr-only" htmlFor="chat-pregunta">
          Pregunta
        </label>
        <textarea
          id="chat-pregunta"
          rows={1}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled || isSending}
          placeholder={placeholder}
          aria-describedby={helperId}
          enterKeyHint="send"
          className="field-sizing-content max-h-40 min-h-11 flex-1 resize-none bg-transparent px-2 py-2.5 text-body text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
        />
        <Button type="submit" size="icon" disabled={!canSend} aria-label="Enviar pregunta">
          {isSending ? (
            <Loader2 className="size-5 motion-safe:animate-spin" aria-hidden="true" />
          ) : (
            <ArrowUp className="size-5" aria-hidden="true" />
          )}
        </Button>
      </form>
      <p id={helperId} className="mx-auto mt-2 max-w-3xl text-caption text-muted-foreground">
        {helperText}
        {tokenBudget !== null && ` Presupuesto: ${formatTokens(tokenBudget)}.`}
      </p>
    </div>
  );
}
