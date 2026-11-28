import type { GraphEdge, GraphNode } from '@/domain/entities/corpus.entity';
import { compareIds, jaccard, round2 } from '@/infrastructure/repositories/mock/text-scoring';

/**
 * Grafo de EJEMPLO. Las aristas y posiciones no están en el contrato del backend:
 * se calculan aquí, sin azar, para que el resultado sea siempre el mismo.
 */

interface LayoutInput {
  readonly id: string;
  readonly terms: readonly string[];
  readonly importance: number;
}

const EDGE_THRESHOLD = 0.1;
const ITERATIONS = 240;
const GRAVITY = 1.2;

export function buildEdges(items: readonly LayoutInput[]): GraphEdge[] {
  const edges: GraphEdge[] = [];
  const degree = new Map<string, number>(items.map((item) => [item.id, 0]));

  for (let i = 0; i < items.length; i += 1) {
    for (let j = i + 1; j < items.length; j += 1) {
      const a = items[i];
      const b = items[j];
      const weight = jaccard(a.terms, b.terms);
      if (weight >= EDGE_THRESHOLD) {
        edges.push({ source: a.id, target: b.id, weight: round2(weight) });
        degree.set(a.id, (degree.get(a.id) ?? 0) + 1);
        degree.set(b.id, (degree.get(b.id) ?? 0) + 1);
      }
    }
  }

  // Cada nodo aislado se une a su vecino más parecido
  // (empate: el más importante y después el id menor).
  for (const item of items) {
    if ((degree.get(item.id) ?? 0) > 0) continue;
    let best: LayoutInput | null = null;
    let bestWeight = -1;
    for (const other of items) {
      if (other.id === item.id) continue;
      const weight = jaccard(item.terms, other.terms);
      const tieWins =
        best !== null &&
        weight === bestWeight &&
        (other.importance > best.importance ||
          (other.importance === best.importance && compareIds(other.id, best.id) < 0));
      if (weight > bestWeight || tieWins) {
        best = other;
        bestWeight = weight;
      }
    }
    if (best) {
      edges.push({ source: item.id, target: best.id, weight: round2(Math.max(bestWeight, 0)) });
      degree.set(item.id, 1);
      degree.set(best.id, (degree.get(best.id) ?? 0) + 1);
    }
  }

  return edges;
}

/** Comunidades por propagación de etiquetas ponderada, en orden fijo de ids. */
function detectCommunities(ids: readonly string[], edges: readonly GraphEdge[]): Map<string, number> {
  const neighbors = new Map<string, Array<{ id: string; weight: number }>>(ids.map((id) => [id, []]));
  for (const edge of edges) {
    // Una arista sin parecido (peso 0) mantiene el grafo conectado, pero no forma comunidad.
    if (edge.weight <= 0) continue;
    neighbors.get(edge.source)?.push({ id: edge.target, weight: edge.weight });
    neighbors.get(edge.target)?.push({ id: edge.source, weight: edge.weight });
  }

  const label = new Map<string, string>(ids.map((id) => [id, id]));
  for (let round = 0; round < 20; round += 1) {
    let changed = false;
    for (const id of ids) {
      const scores = new Map<string, number>();
      for (const neighbor of neighbors.get(id) ?? []) {
        const neighborLabel = label.get(neighbor.id) ?? neighbor.id;
        scores.set(neighborLabel, (scores.get(neighborLabel) ?? 0) + neighbor.weight);
      }
      let bestLabel = label.get(id) ?? id;
      let bestScore = scores.get(bestLabel) ?? 0;
      for (const [candidate, score] of scores) {
        if (score > bestScore || (score === bestScore && compareIds(candidate, bestLabel) < 0)) {
          bestLabel = candidate;
          bestScore = score;
        }
      }
      if (bestLabel !== label.get(id)) {
        label.set(id, bestLabel);
        changed = true;
      }
    }
    if (!changed) break;
  }

  const order = [...new Set(ids.map((id) => label.get(id) ?? id))];
  const index = new Map(order.map((value, position) => [value, position]));
  return new Map(ids.map((id) => [id, index.get(label.get(id) ?? id) ?? 0]));
}

/** Simulación de fuerzas corta (Fruchterman-Reingold) con posiciones iniciales en círculo. */
export function layoutGraph(items: readonly LayoutInput[], edges: readonly GraphEdge[]): GraphNode[] {
  const count = items.length;
  if (count === 0) return [];

  const positions = items.map((_, index) => {
    const angle = (index / count) * Math.PI * 2 - Math.PI / 2;
    return { x: Math.cos(angle), y: Math.sin(angle) };
  });
  const indexOf = new Map(items.map((item, index) => [item.id, index]));
  const k = Math.sqrt(4 / count);
  let temperature = 0.2;

  for (let step = 0; step < ITERATIONS; step += 1) {
    const forces = positions.map(() => ({ x: 0, y: 0 }));

    for (let i = 0; i < count; i += 1) {
      for (let j = i + 1; j < count; j += 1) {
        const dx = positions[i].x - positions[j].x;
        const dy = positions[i].y - positions[j].y;
        const distance = Math.max(Math.hypot(dx, dy), 0.01);
        const push = (k * k) / distance;
        forces[i].x += (dx / distance) * push;
        forces[i].y += (dy / distance) * push;
        forces[j].x -= (dx / distance) * push;
        forces[j].y -= (dy / distance) * push;
      }
    }

    for (const edge of edges) {
      const i = indexOf.get(edge.source);
      const j = indexOf.get(edge.target);
      if (i === undefined || j === undefined) continue;
      const dx = positions[i].x - positions[j].x;
      const dy = positions[i].y - positions[j].y;
      const distance = Math.max(Math.hypot(dx, dy), 0.01);
      const pull = ((distance * distance) / k) * (0.5 + edge.weight);
      forces[i].x -= (dx / distance) * pull;
      forces[i].y -= (dy / distance) * pull;
      forces[j].x += (dx / distance) * pull;
      forces[j].y += (dy / distance) * pull;
    }

    // Gravedad hacia el centro: evita que las comunidades sueltas se alejen.
    for (let i = 0; i < count; i += 1) {
      forces[i].x -= positions[i].x * GRAVITY;
      forces[i].y -= positions[i].y * GRAVITY;
    }

    for (let i = 0; i < count; i += 1) {
      const magnitude = Math.max(Math.hypot(forces[i].x, forces[i].y), 0.0001);
      const move = Math.min(magnitude, temperature);
      positions[i].x += (forces[i].x / magnitude) * move;
      positions[i].y += (forces[i].y / magnitude) * move;
    }
    temperature = Math.max(temperature * 0.98, 0.004);
  }

  const xs = positions.map((point) => point.x);
  const ys = positions.map((point) => point.y);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const spanX = Math.max(Math.max(...xs) - minX, 0.0001);
  const spanY = Math.max(Math.max(...ys) - minY, 0.0001);
  const communities = detectCommunities(
    items.map((item) => item.id),
    edges,
  );

  return items.map((item, index) => ({
    id: item.id,
    x: round2(0.08 + ((positions[index].x - minX) / spanX) * 0.84),
    y: round2(0.1 + ((positions[index].y - minY) / spanY) * 0.8),
    importance: item.importance,
    community: communities.get(item.id) ?? 0,
  }));
}
