import type { GraphEdge, GraphNode } from '@/domain/entities/corpus.entity';
import type { Memory } from '@/domain/entities/memory.entity';

const STOPWORDS = new Set([
  'de', 'la', 'que', 'el', 'en', 'y', 'a', 'los', 'se', 'del', 'las', 'un', 'por', 'con', 'no',
  'una', 'su', 'para', 'es', 'al', 'lo', 'como', 'mas', 'o', 'pero', 'sus', 'le', 'ya', 'fue',
  'este', 'ha', 'si', 'porque', 'esta', 'son', 'entre', 'cuando', 'muy', 'sin', 'sobre', 'mi',
  'tu', 'me', 'te', 'mis', 'tus', 'memoria',
]);

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .split(/[^a-z0-9]+/)
      .filter((token) => token.length > 2 && !STOPWORDS.has(token))
      .map((token) => token.slice(0, 6)),
  );
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let shared = 0;
  for (const token of a) {
    if (b.has(token)) shared += 1;
  }
  return shared / (a.size + b.size - shared);
}

/**
 * Construye nodos y aristas deterministas a partir de los recuerdos reales del backend
 * usando similitud léxica local (texto + claves) y distribución circular ordenada.
 */
export function buildMemoryGraph(memories: readonly Memory[]): {
  nodes: GraphNode[];
  edges: GraphEdge[];
} {
  if (memories.length === 0) return { nodes: [], edges: [] };

  const bags = memories.map((memory) => tokenize(`${memory.text} ${memory.source}`));
  const edges: GraphEdge[] = [];
  const adjacency = new Map<string, string[]>();
  const degreeWeight = new Map<string, number>();

  for (const memory of memories) {
    adjacency.set(memory.id, []);
    degreeWeight.set(memory.id, 0);
  }

  for (let i = 0; i < memories.length; i += 1) {
    for (let j = i + 1; j < memories.length; j += 1) {
      const weight = jaccard(bags[i], bags[j]);
      if (weight >= 0.14) {
        const source = memories[i].id;
        const target = memories[j].id;
        edges.push({ source, target, weight: Math.round(weight * 100) / 100 });
        adjacency.get(source)?.push(target);
        adjacency.get(target)?.push(source);
        degreeWeight.set(source, (degreeWeight.get(source) ?? 0) + weight);
        degreeWeight.set(target, (degreeWeight.get(target) ?? 0) + weight);
      }
    }
  }

  // Componentes conexas como grupos
  const communityById = new Map<string, number>();
  let nextCommunity = 0;
  for (const memory of memories) {
    if (communityById.has(memory.id)) continue;
    const queue = [memory.id];
    communityById.set(memory.id, nextCommunity);
    while (queue.length > 0) {
      const current = queue.shift()!;
      for (const neighbor of adjacency.get(current) ?? []) {
        if (!communityById.has(neighbor)) {
          communityById.set(neighbor, nextCommunity);
          queue.push(neighbor);
        }
      }
    }
    nextCommunity += 1;
  }

  const maxWeight = Math.max(...degreeWeight.values(), 1);
  const count = memories.length;
  const radiusX = count === 1 ? 0 : 0.34;
  const radiusY = count === 1 ? 0 : 0.34;

  const nodes: GraphNode[] = memories.map((memory, index) => {
    const angle = (2 * Math.PI * index) / count - Math.PI / 2;
    const rawImportance = (degreeWeight.get(memory.id) ?? 0) / maxWeight;
    const importance = Math.min(1, Math.max(0.15, rawImportance * 0.7 + (memory.pinned ? 0.3 : 0.15)));
    return {
      id: memory.id,
      x: 0.5 + radiusX * Math.cos(angle),
      y: 0.5 + radiusY * Math.sin(angle),
      importance,
      community: communityById.get(memory.id) ?? index,
    };
  });

  return { nodes, edges };
}
