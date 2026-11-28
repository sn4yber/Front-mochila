# Memo · front-end

Memo es una capa de memoria para agentes de IA. **Lleva solo lo importante.**
La Mochila es el motor: antes de cada respuesta decide qué recuerdos entran al contexto,
cuáles quedan fuera y cuáles se archivan sin borrarse. Los fijados forman el Pasaporte y
siempre entran; lo archivado vive en el Armario.

## Cómo correrlo

```bash
npm install
npm run dev        # http://localhost:4321
npm run build
npx tsc --noEmit -p .
```

Variables (todas opcionales):

| Variable | Valores | Para qué |
|---|---|---|
| `PUBLIC_DATA_SOURCE` | `mock` (por defecto) · `api` | Elige el repositorio de la Mochila. `api` queda reservado para `HttpMochilaRepository`. |
| `PUBLIC_API_URL` | URL | Base del backend. |

Nunca pongas la llave de la API de Google en el front ni en este repo: es público. La medición
de tokens con `countTokens` vive solo en el backend.

## Arquitectura

```
src/
  domain/entities         Memory (contrato congelado), Corpus, PackingResult, ComparisonResult, MemoryOverrides
  domain/repositories     MochilaRepository (puerto)
  application/use-cases   Métricas Top-K contra Mochila, descartes por motivo, traza de 5 pasos, respuesta sin modelo
  application/dto         ChatTurn
  infrastructure/repositories
    mock-mochila.repository.ts   Datos de ejemplo calculados (selección, Top-K y grafo)
    mock/                        Corpus de ejemplo, puntaje local y grafo determinista
  core/di/container.ts    Registro del repositorio según PUBLIC_DATA_SOURCE
  hooks/use-mochila.ts    Corpus, turnos, presupuesto, overrides y errores
  features/               chat · inspector · compare · archive · workspace
```

## Regla de honestidad de los datos de ejemplo

- Todos los números de ejemplo salen de un cálculo en `infrastructure/repositories/mock`; ninguno está escrito a mano.
- Puntaje local = proporción de términos de la pregunta presentes en el recuerdo (sin palabras vacías ni acentos, raíz de 5 letras). **No es BM25.** Puntaje de Mochila = 0.6 × local + 0.4 × importancia.
- Mientras `dataSource` sea `example`, la interfaz muestra el sello «Datos de ejemplo» y la fuente de tokens dice «estimado». Los tokens de salida dicen «Sin medir».
- En «Datos reales» no se muestra ningún número hasta que el núcleo esté conectado.
- TextRank y MMR por recuerdo no existen en el contrato: llegan con el núcleo.

## Contrato y lo que falta del backend

`Memory`: `id, text, source, timestamp (ISO), tokens, pinned, bm25, rank, status ('in' | 'out' | 'archived'), reason`.

Prefijos de `reason` que la interfaz clasifica: `Fijado:`, `Seleccionado:` (extensión propuesta, falta acordarla),
`Repite a`, `Bajo presupuesto:`, `Ruido:`, `Archivado:`.

Eventos SSE previstos para `HttpMochilaRepository` (no implementado hasta que Jorman y Santiago confirmen el formato):
`crawl.page {url, status, robots}`, `memory.created (Memory)`, `index.done {pages, fragments, terms}`,
`mochila.selected {question, budget, memories}`, `tokens.measured {question, without: {tokens}, with: {tokens}, source}`, `error {message}`.

Campos que la interfaz usa y hoy **no** están en el contrato:

1. Respuesta esperada por pregunta (`expected: string[]`) para calcular la exactitud.
2. Aristas (`source, target, weight`) y posiciones (`x, y`) del grafo, más importancia y comunidad por nodo.
3. Los prefijos de `reason` como convención acordada (incluido `Seleccionado:`).
4. El total de tokens medido con la API de Google, con su fuente (`gemini-countTokens`), con y sin Mochila.

## Licencias de terceros

| Recurso | Licencia | Uso |
|---|---|---|
| [Inter](https://rsms.me/inter/) (Google Fonts) | SIL Open Font License 1.1 | Tipografía |
| [Lucide](https://lucide.dev) | ISC | Íconos |
| [Radix UI](https://www.radix-ui.com) | MIT | Primitivas accesibles (diálogo, pestañas, select) |
| [shadcn/ui](https://ui.shadcn.com) | MIT | Base de los componentes de `components/ui` |
| [tw-animate-css](https://github.com/Wombosi/tw-animate-css) | MIT | Clases de entrada y salida |

El grafo usa una simulación de fuerzas propia basada en el algoritmo publicado de Fruchterman y Reingold
(1991) y propagación de etiquetas; no se copió código de terceros.
