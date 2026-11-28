export const MAX_DOCUMENT_BYTES = 15 * 1024 * 1024; // 15 MB

export const ACCEPTED_DOCUMENT_EXTENSIONS = [
  '.pdf',
  '.docx',
  '.md',
  '.markdown',
  '.mdx',
  '.txt',
  '.text',
  '.html',
  '.htm',
  '.csv',
  '.tsv',
  '.log',
  '.rst',
  '.tex',
  '.json',
  '.xml',
  '.yml',
  '.yaml',
  '.js',
  '.mjs',
  '.ts',
  '.jsx',
  '.tsx',
  '.py',
  '.java',
  '.c',
  '.cpp',
  '.cs',
  '.go',
  '.rs',
  '.rb',
  '.php',
  '.sql',
  '.sh',
  '.css',
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'text/markdown',
  'text/html',
  'text/csv',
  'application/json',
].join(',');

const UNSUPPORTED_FORMAT_HINTS: Record<string, string> = {
  doc: 'Los archivos .doc antiguos no se leen. Guárdalo como .docx o PDF.',
  pptx: 'Las presentaciones .pptx no se leen directamente. Expórtalas como PDF.',
  ppt: 'Las presentaciones .ppt no se leen directamente. Expórtalas como PDF.',
  xlsx: 'Las hojas de cálculo .xlsx no se leen directamente. Expórtalas como CSV.',
  xls: 'Las hojas de cálculo .xls no se leen directamente. Expórtalas como CSV.',
  zip: 'Los archivos comprimidos .zip no se leen. Sube un documento individual.',
  rar: 'Los archivos comprimidos .rar no se leen. Sube un documento individual.',
};

export interface ExtractedDocumentResult {
  readonly fileName: string;
  readonly text: string;
  readonly truncated: boolean;
  readonly originalChars: number;
}

function getExtension(fileName: string): string {
  const match = fileName.toLowerCase().match(/\.([a-z0-9]+)$/);
  return match?.[1] ?? '';
}

async function readPdfText(buffer: ArrayBuffer): Promise<string> {
  const [pdfjs, workerModule] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ]);

  pdfjs.GlobalWorkerOptions.workerSrc = workerModule.default;

  const loadingTask = pdfjs.getDocument({ data: new Uint8Array(buffer) });
  const pdf = await loadingTask.promise;
  const pages: string[] = [];

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item) => {
        if (!('str' in item)) return '';
        return item.str + (item.hasEOL ? '\n' : ' ');
      })
      .join('');
    pages.push(pageText);
  }

  return pages.join('\n\n');
}

interface BrowserMammoth {
  extractRawText(input: { arrayBuffer: ArrayBuffer }): Promise<{ value: string }>;
}

let mammothLoadPromise: Promise<BrowserMammoth> | null = null;

async function loadBrowserMammoth(): Promise<BrowserMammoth> {
  const win = window as Window & { mammoth?: BrowserMammoth };
  if (win.mammoth) return win.mammoth;
  if (!mammothLoadPromise) {
    mammothLoadPromise = (async () => {
      const { default: scriptUrl } = await import('mammoth/mammoth.browser.min.js?url');
      await new Promise<void>((resolve, reject) => {
        const script = document.createElement('script');
        script.src = scriptUrl;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('No se pudo cargar el lector de Word (.docx).'));
        document.head.appendChild(script);
      });
      if (!win.mammoth) {
        throw new Error('El lector de Word (.docx) no se inicializó correctamente.');
      }
      return win.mammoth;
    })();
  }
  return mammothLoadPromise;
}

async function readDocxText(buffer: ArrayBuffer): Promise<string> {
  const mammoth = await loadBrowserMammoth();
  const result = await mammoth.extractRawText({ arrayBuffer: buffer });
  return result.value;
}

/**
 * Extrae texto plano en el navegador de PDF, Word (.docx), HTML, Markdown,
 * CSV, JSON, texto y archivos de código fuente.
 */
export async function extractTextFromFile(
  file: File,
  maxChars: number,
): Promise<ExtractedDocumentResult> {
  const ext = getExtension(file.name);

  if (ext && UNSUPPORTED_FORMAT_HINTS[ext]) {
    throw new Error(UNSUPPORTED_FORMAT_HINTS[ext]);
  }

  if (file.size > MAX_DOCUMENT_BYTES) {
    throw new Error('El archivo supera el máximo permitido de 15 MB.');
  }

  let rawText: string;

  if (ext === 'pdf' || file.type === 'application/pdf') {
    rawText = await readPdfText(await file.arrayBuffer());
  } else if (
    ext === 'docx' ||
    file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    rawText = await readDocxText(await file.arrayBuffer());
  } else {
    const text = await file.text();
    if (ext === 'html' || ext === 'htm' || file.type === 'text/html') {
      const parsed = new DOMParser().parseFromString(text, 'text/html');
      rawText = parsed.body?.innerText ?? text;
    } else if (/[\u0000-\u0008\u000E-\u001F]/.test(text.slice(0, 4000))) {
      throw new Error(
        'Parece un archivo binario no compatible. Sube PDF, Word (.docx), Markdown, HTML, CSV, JSON, texto o código.',
      );
    } else {
      rawText = text;
    }
  }

  const normalized = rawText.replace(/\r\n?/g, '\n').replace(/[ \t]+/g, ' ').trim();

  if (!normalized) {
    throw new Error(
      'No se encontró texto legible en el archivo (si es un PDF escaneado como imagen, el OCR no está incluido).',
    );
  }

  const originalChars = normalized.length;
  const truncated = originalChars > maxChars;
  const text = truncated ? normalized.slice(0, maxChars) : normalized;

  return {
    fileName: file.name,
    text,
    truncated,
    originalChars,
  };
}
