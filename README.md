# MEMO · Front-end

**MEMO — una memoria que recuerda lo importante y olvida lo que sobra.**
Proyecto del **Agent Memory Hackathon (DevFest Cartagena 2026)**.

Interfaz web de **MEMO** construida con **Astro + React 19 + TypeScript + Tailwind CSS v4** bajo arquitectura SOLID, conectada directamente al backend real en `https://mochila.onrender.com`.

## Qué puedes hacer en la interfaz

- **Chat (vista general)**: conversa con MEMO de forma natural y adjunta o arrastra documentos (**PDF, Word `.docx`, Markdown, HTML, CSV, JSON, texto o código**). La memoria, el perfil adaptativo y la compresión de mensajes largos ocurren automáticamente. En cada respuesta puedes ver los tokens reales de Gemini (`entrada`, `salida`, `razonamiento`), los cambios de memoria, el perfil adaptado y la traza de selección.
- **Inspector lateral**: muestra los tokens reales del turno, qué notas entraron y cuáles quedaron fuera (con motivo: `irrelevante`, `redundante`, `presupuesto`, `archivado`), acciones rápidas para **fijar** (Pasaporte), **archivar** (Armario) o **restaurar**, comparación bajo demanda del turno y un **grafo de similitud** entre tus recuerdos reales.
- **Armario (herramienta específica)**: consulta, busca, restaura o fija los recuerdos archivados sin borrarlos.
- **Comparar (herramienta específica)**: ejecuta `POST /api/comparar` bajo demanda para comparar **Sin MEMO** frente a **Con MEMO** con las respuestas y tokens reales de Gemini más el `%` de ahorro en entrada.
- **Compresor (herramienta específica)**: carga o arrastra un documento largo (hasta `15 MB` / `100.000` caracteres), ajusta el presupuesto (`20` a `20.000` tokens) y ejecuta `POST /api/comprimir` (local, 0 tokens de IA) para ver los puntajes **TextRank + BM25 + MMR** frase por frase, o `POST /api/preguntar` para comparar **Texto completo vs Comprimido** en Gemini.
- **Sidebar**: muestra el modelo activo, el presupuesto de memoria del servidor, el **Perfil adaptativo** deducido por la IA, el **Pasaporte** (notas fijadas) y el botón **Reiniciar memoria** (`DELETE /api/memoria`).

## Cómo correrlo

```bash
npm install
npm run dev        # http://localhost:4321
npm run check      # verificación de tipos (astro check)
npm run build      # build estático en dist/
```

Variable de entorno opcional (`.env` o `.env.local`):

| Variable | Por defecto | Para qué |
|---|---|---|
| `PUBLIC_API_URL` | `https://mochila.onrender.com` | URL base del backend de MEMO (útil para apuntar a `http://127.0.0.1:3000` en desarrollo local). |

> Nunca pongas la llave `GEMINI_API_KEY` en este repositorio: el frontend es público y todas las llamadas a Gemini viven en el backend.

## Contratos HTTP integrados

| Método y ruta | Uso en el frontend |
|---|---|
| `GET /api/estado` | Carga inicial y sincronización de `modelo`, `presupuesto`, `perfil` y `memorias`. |
| `POST /api/chat` | Envío de mensajes (máx. `20.000` chars) con respuesta, tokens reales, selección, cambios, compresión y perfil. |
| `POST /api/comparar` | Comparación bajo demanda **Sin MEMO** vs **Con MEMO** en el Comparador y el Inspector. |
| `POST /api/memoria/:id/fijar` | Alterna `fijado` (Pasaporte). |
| `POST /api/memoria/:id/olvidar` | Archiva un recuerdo sin borrarlo (Armario). |
| `POST /api/memoria/:id/recuperar` | Restaura un recuerdo del Armario. |
| `DELETE /api/memoria` | Reinicia todos los recuerdos, el perfil adaptativo y el historial reciente. |
| `POST /api/comprimir` | Compresión local (`0` tokens de IA) con TextRank + BM25 + MMR. |
| `POST /api/preguntar` | Comparativa con Gemini entre texto completo y contexto comprimido. |

## Arquitectura

```text
src/
  domain/
    entities/           Memory, PackingResult, ApiTokens, BackendComparison, ContextCompressionResult
    repositories/       MochilaRepository y ContextCompressorRepository (puertos segregados ISP)
  application/
    dto/                ChatTurn
    use-cases/          Métricas reales de comparación, grupos de descarte, traza y grafo de recuerdos
  infrastructure/
    http/               FetchHttpClient (parseo de errores JSON y manejo de red/cold start)
    mappers/            MochilaApiMapper (transformación pura API -> Dominio)
    repositories/       HttpMochilaRepository, HttpContextCompressorRepository
    files/              document-text-extractor.ts (lectura de PDF, DOCX, HTML, MD, CSV, JSON y código)
  core/di/container.ts  Inyección de dependencias con PUBLIC_API_URL
  hooks/                useMochila, useContextCompressor, useTheme, useMediaQuery
  features/             chat · inspector · compare · archive · context · workspace
```

## Licencias de terceros

| Recurso | Licencia | Uso |
|---|---|---|
| [Inter](https://rsms.me/inter/) (Google Fonts) | SIL Open Font License 1.1 | Tipografía |
| [Lucide](https://lucide.dev) | ISC | Íconos |
| [Radix UI](https://www.radix-ui.com) | MIT | Primitivas accesibles (diálogo, pestañas, select) |
| [shadcn/ui](https://ui.shadcn.com) | MIT | Base de componentes en `components/ui` |
| [tw-animate-css](https://github.com/Wombosi/tw-animate-css) | MIT | Animaciones |
| [pdf.js (`pdfjs-dist`)](https://mozilla.github.io/pdf.js/) | Apache-2.0 | Extracción local de texto de archivos PDF en el navegador (carga diferida) |
| [mammoth](https://github.com/mwilliamson/mammoth.js) | BSD-2-Clause | Extracción local de texto de documentos Word `.docx` en el navegador (carga diferida) |
