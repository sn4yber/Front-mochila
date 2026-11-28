/**
 * Puntaje local de EJEMPLO. No es BM25, TextRank ni MMR: eso llega con el núcleo.
 * Solo sirve para que los datos de ejemplo salgan de un cálculo y no de valores escritos a mano.
 */

const STOPWORDS = new Set(
  (
    'a al algo ante con contra cual cuál como de del desde donde durante e el ella ellos en entre era es esa ese esta este ' +
    'esto ha hay la las le les lo los mas me mi muy no nos o para pero por que qué quien quién se si sin sobre su sus te ' +
    'tu un una uno unos y ya son cada tiene puede pueden fue ser hace am pm p m'
  )
    .split(' ')
    .map((word) => stripAccents(word)),
);

function stripAccents(value: string): string {
  return value.normalize('NFD').replace(/[̀-ͯ]/g, '');
}

/** Raíz simple: las primeras 5 letras ("entregas" y "entrega" → "entre"). */
const STEM_LENGTH = 5;

/** Términos sin acentos, sin palabras vacías, recortados a su raíz y sin duplicados. */
export function extractTerms(text: string): readonly string[] {
  const normalized = stripAccents(text.toLowerCase());
  const unique = new Set<string>();
  for (const token of normalized.split(/[^a-z0-9]+/)) {
    if (token.length > 1 && !STOPWORDS.has(token)) unique.add(token.slice(0, STEM_LENGTH));
  }
  return [...unique];
}

/** Términos únicos sin palabras vacías (para el conteo del índice), sin recortar. */
export function uniqueWords(text: string): readonly string[] {
  const normalized = stripAccents(text.toLowerCase());
  return [...new Set(normalized.split(/[^a-z0-9]+/).filter((t) => t.length > 1 && !STOPWORDS.has(t)))];
}

/** Proporción de términos de la pregunta presentes en el recuerdo (0 a 1). */
export function localScore(questionTerms: readonly string[], memoryTerms: readonly string[]): number {
  if (questionTerms.length === 0) return 0;
  const memorySet = new Set(memoryTerms);
  let hits = 0;
  for (const term of questionTerms) {
    if (memorySet.has(term)) hits += 1;
  }
  return hits / questionTerms.length;
}

/** Similitud de Jaccard entre dos conjuntos de términos (0 a 1). */
export function jaccard(a: readonly string[], b: readonly string[]): number {
  const setA = new Set(a);
  const setB = new Set(b);
  let intersection = 0;
  for (const term of setA) {
    if (setB.has(term)) intersection += 1;
  }
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

/** Orden natural de ids tipo "m2" < "m10". */
export function compareIds(a: string, b: string): number {
  const numA = Number.parseInt(a.replace(/\D/g, ''), 10);
  const numB = Number.parseInt(b.replace(/\D/g, ''), 10);
  if (Number.isNaN(numA) || Number.isNaN(numB) || numA === numB) return a.localeCompare(b);
  return numA - numB;
}

export function round2(value: number): number {
  return Math.round(value * 100) / 100;
}
