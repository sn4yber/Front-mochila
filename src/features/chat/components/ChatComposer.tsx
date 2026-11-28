import * as React from 'react';
import { ArrowUp, FileText, Loader2, Paperclip, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { MAX_CHAT_CHARS } from '@/hooks/use-mochila';
import {
  ACCEPTED_DOCUMENT_EXTENSIONS,
  extractTextFromFile,
  type ExtractedDocumentResult,
} from '@/infrastructure/files/document-text-extractor';
import { formatNumber, formatTokens } from '@/lib/format';
import { cn } from '@/lib/utils';

interface ChatComposerProps {
  disabled?: boolean;
  isSending?: boolean;
  tokenBudget?: number | null;
  placeholder?: string;
  onSend?: (message: string) => void | Promise<void>;
}

const LONG_MESSAGE_CHARS = 1_000; // ~250 tokens, umbral de compresión automática del servidor

export function ChatComposer({
  disabled = false,
  isSending = false,
  tokenBudget = null,
  placeholder = 'Escribe un mensaje o adjunta un PDF, Word (.docx) o archivo de texto…',
  onSend,
}: ChatComposerProps) {
  const [draft, setDraft] = React.useState('');
  const [attached, setAttached] = React.useState<ExtractedDocumentResult | null>(null);
  const [isReadingFile, setIsReadingFile] = React.useState(false);
  const [fileError, setFileError] = React.useState<string | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const helperId = React.useId();

  const composedMessage = React.useMemo(() => {
    const note = draft.trim();
    if (!attached) return note;
    const header = `[Documento adjunto: ${attached.fileName}]\n${attached.text}`;
    return note ? `${header}\n\n${note}` : header;
  }, [attached, draft]);

  const totalChars = composedMessage.length;
  const overLimit = totalChars > MAX_CHAT_CHARS;
  const willCompress = totalChars > LONG_MESSAGE_CHARS && !overLimit;
  const canSend =
    !disabled && !isSending && !isReadingFile && !overLimit && Boolean(onSend) && totalChars > 0;

  const loadFile = async (file: File) => {
    setFileError(null);
    setIsReadingFile(true);
    try {
      const reserve = Math.max(draft.trim().length + 80, 200);
      const maxForDoc = Math.max(MAX_CHAT_CHARS - reserve, 1_000);
      const extracted = await extractTextFromFile(file, maxForDoc);
      setAttached(extracted);
    } catch (cause) {
      setFileError(
        `${file.name}: ${cause instanceof Error ? cause.message : 'No pudimos leer el archivo.'}`,
      );
    } finally {
      setIsReadingFile(false);
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    await loadFile(file);
  };

  const handleDragOver = (event: React.DragEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!disabled && !isSending && !isReadingFile) setIsDragging(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLFormElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsDragging(false);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (disabled || isSending || isReadingFile) return;
    const file = event.dataTransfer.files?.[0];
    if (file) void loadFile(file);
  };

  const submit = async (event?: React.SyntheticEvent<HTMLFormElement>) => {
    event?.preventDefault();
    if (!canSend || !composedMessage || !onSend) return;
    const toSend = composedMessage;
    setDraft('');
    setAttached(null);
    setFileError(null);
    await onSend(toSend);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void submit();
    }
  };

  return (
    <div className="shrink-0 border-t border-border bg-background px-4 pt-3 pb-3 sm:px-6 lg:pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      {attached && (
        <div className="mx-auto mb-2 flex max-w-3xl items-center justify-between gap-2 rounded-md border border-primary/40 bg-primary-soft/40 px-3 py-2 text-caption">
          <div className="flex min-w-0 items-center gap-2">
            <FileText className="size-4 shrink-0 text-primary" aria-hidden="true" />
            <span className="truncate font-semibold">{attached.fileName}</span>
            <span className="shrink-0 text-muted-foreground tabular">
              ({formatNumber(attached.text.length)} chars
              {attached.truncated ? ', recortado' : ''})
            </span>
          </div>
          <button
            type="button"
            onClick={() => setAttached(null)}
            aria-label={`Quitar ${attached.fileName}`}
            className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {fileError && (
        <p
          role="alert"
          className="mx-auto mb-2 max-w-3xl rounded-md border border-destructive/40 bg-destructive-soft px-3 py-2 text-caption text-destructive"
        >
          {fileError}
        </p>
      )}

      <form
        onSubmit={submit}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'mx-auto flex max-w-3xl items-end gap-2 rounded-lg border bg-background p-2 transition-[border-color,background-color] duration-150 ease-standard',
          overLimit
            ? 'border-destructive'
            : isDragging
              ? 'border-primary bg-primary-soft/30'
              : 'border-input focus-within:border-primary',
        )}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED_DOCUMENT_EXTENSIONS}
          className="hidden"
          onChange={(event) => void handleFileChange(event)}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          disabled={disabled || isSending || isReadingFile}
          onClick={() => fileInputRef.current?.click()}
          aria-label="Adjuntar PDF, Word (.docx) o archivo de texto"
          title="Adjuntar PDF, Word (.docx), Markdown, HTML, CSV, JSON o código"
        >
          {isReadingFile ? (
            <Loader2 className="size-5 motion-safe:animate-spin" aria-hidden="true" />
          ) : (
            <Paperclip className="size-5" aria-hidden="true" />
          )}
        </Button>

        <label className="sr-only" htmlFor="chat-pregunta">
          Mensaje
        </label>
        <textarea
          id="chat-pregunta"
          rows={1}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled || isSending}
          placeholder={
            attached
              ? 'Escribe tu pregunta sobre el archivo adjunto (o pulsa Enviar)…'
              : placeholder
          }
          aria-describedby={helperId}
          enterKeyHint="send"
          className="field-sizing-content max-h-40 min-h-11 flex-1 resize-none bg-transparent px-2 py-2.5 text-body text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
        />
        <Button type="submit" size="icon" disabled={!canSend} aria-label="Enviar mensaje">
          {isSending ? (
            <Loader2 className="size-5 motion-safe:animate-spin" aria-hidden="true" />
          ) : (
            <ArrowUp className="size-5" aria-hidden="true" />
          )}
        </Button>
      </form>
      <div
        id={helperId}
        className="mx-auto mt-2 flex max-w-3xl flex-wrap items-center justify-between gap-2 text-caption text-muted-foreground"
      >
        <span>
          {overLimit
            ? `Supera el límite de ${formatNumber(MAX_CHAT_CHARS)} caracteres.`
            : willCompress
              ? 'Mensaje largo: el servidor lo comprimirá con TextRank + MMR antes de enviarlo a Gemini.'
              : tokenBudget !== null
                ? `Presupuesto de memoria: ${formatTokens(tokenBudget)} · Adjunta o arrastra PDF, DOCX o texto.`
                : 'Conectado al núcleo de MOCHILA.'}
        </span>
        {totalChars > 0 && (
          <span className={cn('tabular', overLimit && 'font-semibold text-destructive')}>
            {formatNumber(totalChars)} / {formatNumber(MAX_CHAT_CHARS)}
          </span>
        )}
      </div>
    </div>
  );
}
