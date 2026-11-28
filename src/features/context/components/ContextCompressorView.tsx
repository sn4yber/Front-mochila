import * as React from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  FileUp,
  Loader2,
  RotateCcw,
  Scissors,
  Sparkles,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type {
  ContextCompressionResult,
  ContextQuestionComparison,
} from '@/domain/entities/context.entity';
import { SectionHeader } from '@/features/workspace/components/SectionHeader';
import {
  DEFAULT_CONTEXT_BUDGET,
  MAX_CONTEXT_BUDGET,
  MAX_CONTEXT_TEXT_CHARS,
  MIN_CONTEXT_BUDGET,
} from '@/hooks/use-context-compressor';
import {
  ACCEPTED_DOCUMENT_EXTENSIONS,
  extractTextFromFile,
} from '@/infrastructure/files/document-text-extractor';
import { formatNumber, formatPercent, formatTokens } from '@/lib/format';
import { cn } from '@/lib/utils';

const BUDGET_SHORTCUTS = [80, 150, 300, 600, 1200] as const;

interface ContextCompressorViewProps {
  titleId: string;
  compression: ContextCompressionResult | null;
  qaComparison: ContextQuestionComparison | null;
  isCompressing: boolean;
  isAsking: boolean;
  error: string | null;
  onOpenMenu: () => void;
  onCompress: (texto: string, pregunta: string, presupuesto: number) => Promise<void>;
  onAsk: (texto: string, pregunta: string, presupuesto: number) => Promise<void>;
  onReset: () => void;
}

/**
 * Compresor de Contexto (TextRank + BM25 + MMR):
 * - Carga local de PDF, Word (.docx), Markdown, HTML, CSV, JSON, texto y código
 * - POST /api/comprimir (local en el servidor, 0 tokens de Gemini)
 * - POST /api/preguntar (comparativa Completo vs Comprimido en Gemini)
 */
export function ContextCompressorView({
  titleId,
  compression,
  qaComparison,
  isCompressing,
  isAsking,
  error,
  onOpenMenu,
  onCompress,
  onAsk,
  onReset,
}: ContextCompressorViewProps) {
  const [texto, setTexto] = React.useState('');
  const [pregunta, setPregunta] = React.useState('');
  const [presupuesto, setPresupuesto] = React.useState<number>(DEFAULT_CONTEXT_BUDGET);
  const [fileName, setFileName] = React.useState<string | null>(null);
  const [fileStatus, setFileStatus] = React.useState<string | null>(null);
  const [fileError, setFileError] = React.useState<string | null>(null);
  const [isReadingFile, setIsReadingFile] = React.useState(false);
  const [isDragging, setIsDragging] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [onlySelected, setOnlySelected] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const busy = isCompressing || isAsking || isReadingFile;
  const overLimit = texto.length > MAX_CONTEXT_TEXT_CHARS;
  const canCompress = !busy && texto.trim().length > 0 && !overLimit;
  const canAsk = canCompress && pregunta.trim().length > 0;

  const loadDocumentFile = async (file: File) => {
    setFileError(null);
    setFileStatus(`Leyendo ${file.name}…`);
    setIsReadingFile(true);
    try {
      const extracted = await extractTextFromFile(file, MAX_CONTEXT_TEXT_CHARS);
      setTexto(extracted.text);
      setFileName(extracted.fileName);
      if (extracted.truncated) {
        setFileStatus(
          `${extracted.fileName}: ${formatNumber(extracted.text.length)} de ${formatNumber(extracted.originalChars)} caracteres cargados (recortado al máximo del servidor).`,
        );
      } else {
        setFileStatus(
          `${extracted.fileName}: ${formatNumber(extracted.text.length)} caracteres extraídos.`,
        );
      }
    } catch (cause) {
      setFileStatus(null);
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
    await loadDocumentFile(file);
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!busy) setIsDragging(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsDragging(false);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (busy) return;
    const file = event.dataTransfer.files?.[0];
    if (file) void loadDocumentFile(file);
  };

  const handleCopyCompressed = async () => {
    if (!compression?.contexto) return;
    try {
      await navigator.clipboard.writeText(compression.contexto);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleClear = () => {
    setTexto('');
    setPregunta('');
    setFileName(null);
    setFileStatus(null);
    setFileError(null);
    onReset();
  };

  const visibleSentences = React.useMemo(() => {
    if (!compression) return [];
    return onlySelected
      ? compression.frases.filter((frase) => frase.elegida)
      : compression.frases;
  }, [compression, onlySelected]);

  const selectedCount = React.useMemo(
    () => compression?.frases.filter((f) => f.elegida).length ?? 0,
    [compression],
  );

  return (
    <section
      aria-labelledby={titleId}
      className="flex h-full min-h-0 min-w-0 flex-1 flex-col bg-background"
    >
      <SectionHeader
        title="Compresor de contexto"
        titleId={titleId}
        subtitle="TextRank + BM25 + MMR para reducir documentos largos antes de enviarlos a Gemini"
        onOpenMenu={onOpenMenu}
      />

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-6 sm:px-6">
          {(error || fileError) && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive-soft px-4 py-3 text-caption text-destructive"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{error ?? fileError}</span>
            </div>
          )}

          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={cn(
              'flex flex-col gap-4 rounded-lg border bg-card p-4 transition-colors duration-150 ease-standard',
              isDragging ? 'border-primary bg-primary-soft/30' : 'border-border',
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <label htmlFor="compresor-texto" className="text-body font-semibold">
                  Documento o texto de entrada
                </label>
                {fileName && <Badge variant="muted">{fileName}</Badge>}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={ACCEPTED_DOCUMENT_EXTENSIONS}
                  className="hidden"
                  onChange={(event) => void handleFileChange(event)}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={busy}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {isReadingFile ? (
                    <>
                      <Loader2 className="size-4 motion-safe:animate-spin" aria-hidden="true" />
                      Leyendo archivo…
                    </>
                  ) : (
                    <>
                      <FileUp className="size-4" aria-hidden="true" />
                      Subir PDF, Word o archivo
                    </>
                  )}
                </Button>
                {(texto || compression) && (
                  <Button
                    type="button"
                    variant="quiet"
                    size="sm"
                    disabled={busy}
                    onClick={handleClear}
                  >
                    <RotateCcw className="size-4" aria-hidden="true" />
                    Limpiar
                  </Button>
                )}
              </div>
            </div>

            {fileStatus && (
              <p aria-live="polite" className="text-caption font-medium text-primary">
                {fileStatus}
              </p>
            )}

            <Textarea
              id="compresor-texto"
              value={texto}
              onChange={(event) => setTexto(event.target.value)}
              placeholder="Pega aquí un documento largo o arrastra un PDF, Word (.docx), Markdown, HTML, CSV, JSON o archivo de código (máx. 100.000 caracteres)…"
              rows={7}
              disabled={busy}
              className="font-mono text-caption"
            />

            <div className="flex flex-wrap items-center justify-between gap-2 text-caption text-muted-foreground">
              <span>
                Soporta PDF, Word (.docx), Markdown, HTML, CSV, JSON, texto y código (máx. 15 MB) —
                también puedes arrastrarlo aquí.
              </span>
              <span className={cn('tabular', overLimit && 'font-semibold text-destructive')}>
                {formatNumber(texto.length)} / {formatNumber(MAX_CONTEXT_TEXT_CHARS)} caracteres
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-border pt-4 md:grid-cols-[minmax(0,1fr)_16rem]">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="compresor-pregunta" className="text-caption font-semibold">
                  Pregunta opcional (guía BM25; obligatoria para consultar a Gemini)
                </label>
                <Input
                  id="compresor-pregunta"
                  value={pregunta}
                  onChange={(event) => setPregunta(event.target.value)}
                  placeholder="Ej. ¿Cuáles son los riesgos principales y fechas límite?"
                  maxLength={500}
                  disabled={busy}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="compresor-presupuesto" className="text-caption font-semibold">
                  Presupuesto objetivo (tokens)
                </label>
                <Input
                  id="compresor-presupuesto"
                  type="number"
                  min={MIN_CONTEXT_BUDGET}
                  max={MAX_CONTEXT_BUDGET}
                  value={presupuesto}
                  onChange={(event) => setPresupuesto(Number(event.target.value))}
                  disabled={busy}
                  className="tabular"
                />
                <div className="flex flex-wrap gap-1">
                  {BUDGET_SHORTCUTS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      disabled={busy}
                      onClick={() => setPresupuesto(preset)}
                      className={cn(
                        'min-h-8 cursor-pointer rounded-md border px-2 text-caption font-semibold tabular transition-colors duration-150 ease-standard',
                        presupuesto === preset
                          ? 'border-primary bg-primary-soft text-primary'
                          : 'border-border text-muted-foreground hover:border-foreground hover:text-foreground',
                      )}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                type="button"
                disabled={!canCompress}
                onClick={() => void onCompress(texto, pregunta, presupuesto)}
              >
                {isCompressing ? (
                  <>
                    <Loader2 className="size-4 motion-safe:animate-spin" aria-hidden="true" />
                    Comprimiendo…
                  </>
                ) : (
                  <>
                    <Scissors className="size-4" aria-hidden="true" />
                    Comprimir (0 tokens)
                  </>
                )}
              </Button>

              <Button
                type="button"
                variant="outline"
                disabled={!canAsk}
                onClick={() => void onAsk(texto, pregunta, presupuesto)}
              >
                {isAsking ? (
                  <>
                    <Loader2 className="size-4 motion-safe:animate-spin" aria-hidden="true" />
                    Consultando a Gemini…
                  </>
                ) : (
                  <>
                    <Sparkles className="size-4" aria-hidden="true" />
                    Preguntar a Gemini (Completo vs Comprimido)
                  </>
                )}
              </Button>
            </div>
          </div>

          {compression && (
            <section aria-labelledby="resultado-compresion" className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id="resultado-compresion" className="text-title font-semibold">
                  Resultado de la compresión
                </h2>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void handleCopyCompressed()}
                >
                  {copied ? (
                    <>
                      <Check className="size-4 text-state-in" aria-hidden="true" />
                      Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="size-4" aria-hidden="true" />
                      Copiar contexto comprimido
                    </>
                  )}
                </Button>
              </div>

              <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-md border border-border bg-card p-3">
                  <dt className="text-caption text-muted-foreground">Texto original</dt>
                  <dd className="text-heading font-semibold tabular">
                    {formatTokens(compression.tokensOriginal)}
                  </dd>
                </div>
                <div className="rounded-md border border-primary bg-card p-3">
                  <dt className="text-caption text-muted-foreground">Contexto comprimido</dt>
                  <dd className="text-heading font-semibold tabular">
                    {formatTokens(compression.tokensComprimido)}
                  </dd>
                </div>
                <div className="rounded-md border border-border bg-card p-3">
                  <dt className="text-caption text-muted-foreground">Ahorro estimado</dt>
                  <dd className="text-heading font-semibold text-state-in tabular">
                    {formatPercent(compression.ahorro)}
                  </dd>
                </div>
              </dl>

              <div className="rounded-lg border border-border bg-card p-4">
                <p className="mb-2 text-caption font-semibold text-muted-foreground">
                  Contexto seleccionado ({selectedCount} de {compression.frases.length} frases)
                </p>
                <p className="text-body text-pretty whitespace-pre-wrap">{compression.contexto}</p>
              </div>

              {qaComparison && (
                <section aria-labelledby="comparativa-gemini" className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 id="comparativa-gemini" className="text-title font-semibold">
                      Respuesta real de Gemini: Completo vs Comprimido
                    </h3>
                    <Badge variant="in">
                      Ahorro real en entrada: {formatPercent(qaComparison.ahorroEntrada)}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    <article className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4">
                      <header>
                        <h4 className="text-body font-semibold">Texto completo</h4>
                        <p className="text-caption text-muted-foreground tabular">
                          Entrada: {formatTokens(qaComparison.completo.tokens.entrada)} · Salida:{' '}
                          {formatTokens(qaComparison.completo.tokens.salida)} · Total:{' '}
                          {formatTokens(qaComparison.completo.tokens.total)}
                        </p>
                      </header>
                      <p className="text-body text-pretty whitespace-pre-wrap">
                        {qaComparison.completo.texto}
                      </p>
                    </article>

                    <article className="flex flex-col gap-3 rounded-lg border border-primary bg-card p-4">
                      <header>
                        <h4 className="text-body font-semibold">Texto comprimido</h4>
                        <p className="text-caption text-muted-foreground tabular">
                          Entrada: {formatTokens(qaComparison.comprimido.tokens.entrada)} · Salida:{' '}
                          {formatTokens(qaComparison.comprimido.tokens.salida)} · Total:{' '}
                          {formatTokens(qaComparison.comprimido.tokens.total)}
                        </p>
                      </header>
                      <p className="text-body text-pretty whitespace-pre-wrap">
                        {qaComparison.comprimido.texto}
                      </p>
                    </article>
                  </div>
                </section>
              )}

              <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-body font-semibold">
                    Detalle por frase (TextRank global · BM25 local · Puntaje)
                  </h3>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      aria-pressed={!onlySelected}
                      onClick={() => setOnlySelected(false)}
                      className={cn(
                        'min-h-9 cursor-pointer rounded-md border px-3 text-caption font-semibold',
                        !onlySelected
                          ? 'border-primary bg-primary-soft text-primary'
                          : 'border-border text-muted-foreground',
                      )}
                    >
                      Todas ({compression.frases.length})
                    </button>
                    <button
                      type="button"
                      aria-pressed={onlySelected}
                      onClick={() => setOnlySelected(true)}
                      className={cn(
                        'min-h-9 cursor-pointer rounded-md border px-3 text-caption font-semibold',
                        onlySelected
                          ? 'border-primary bg-primary-soft text-primary'
                          : 'border-border text-muted-foreground',
                      )}
                    >
                      Elegidas ({selectedCount})
                    </button>
                  </div>
                </div>

                <ol className="flex flex-col divide-y divide-border">
                  {visibleSentences.map((frase) => (
                    <li
                      key={frase.i}
                      className={cn('flex flex-col gap-1 py-3', !frase.elegida && 'opacity-70')}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-caption font-semibold text-muted-foreground tabular">
                            #{frase.i + 1}
                          </span>
                          <Badge variant={frase.elegida ? 'in' : 'out'}>
                            {frase.elegida ? 'Elegida' : 'Descartada'}
                          </Badge>
                        </div>
                        <p className="text-caption text-muted-foreground tabular">
                          ~{formatTokens(frase.tokens)} · TextRank {frase.global.toFixed(2)} · BM25{' '}
                          {frase.local.toFixed(2)} · Total{' '}
                          <strong className="text-foreground">{frase.puntaje.toFixed(2)}</strong>
                        </p>
                      </div>
                      <p className="text-caption text-pretty">{frase.texto}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </section>
          )}
        </div>
      </div>
    </section>
  );
}
