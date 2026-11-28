import * as React from 'react';

import type { GraphEdge, GraphNode } from '@/domain/entities/corpus.entity';
import { STATUS_LABEL, type Memory } from '@/domain/entities/memory.entity';
import { cn } from '@/lib/utils';

const WIDTH = 1000;
const HEIGHT = 600;

interface MemoryGraphProps {
  nodes: readonly GraphNode[];
  edges: readonly GraphEdge[];
  /** Recuerdos del turno (estado y fijado actuales). */
  memories: readonly Memory[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  /** false = vista previa sin interacción (va dentro de un botón). */
  interactive?: boolean;
  className?: string;
}

/** Número visible de cada grupo (solo comunidades de 2 o más recuerdos). */
export function communityNumbers(nodes: readonly GraphNode[]): Map<number, number> {
  const sizes = new Map<number, number>();
  for (const node of nodes) sizes.set(node.community, (sizes.get(node.community) ?? 0) + 1);
  const numbers = new Map<number, number>();
  for (const node of nodes) {
    if ((sizes.get(node.community) ?? 0) >= 2 && !numbers.has(node.community)) {
      numbers.set(node.community, numbers.size + 1);
    }
  }
  return numbers;
}

function radiusFor(node: GraphNode): number {
  return 18 + node.importance * 14;
}

/**
 * Grafo de recuerdos en SVG. Estado por color y forma:
 * en la mochila = círculo lleno; fuera = círculo punteado; archivado = cuadro.
 * Tamaño por importancia. Fijado = anillo morado. Activo = halo morado.
 * Teclado: Tab entra a los nodos, flechas recorren, Enter o Espacio eligen.
 */
export function MemoryGraph({
  nodes,
  edges,
  memories,
  selectedId = null,
  onSelect,
  interactive = true,
  className,
}: MemoryGraphProps) {
  const [focusedId, setFocusedId] = React.useState<string | null>(null);
  const nodeRefs = React.useRef(new Map<string, SVGGElement>());
  const byId = React.useMemo(() => new Map(memories.map((memory) => [memory.id, memory])), [memories]);
  const position = React.useMemo(
    () => new Map(nodes.map((node) => [node.id, { x: node.x * WIDTH, y: node.y * HEIGHT, r: radiusFor(node) }])),
    [nodes],
  );

  const communities = React.useMemo(() => {
    const numbers = communityNumbers(nodes);
    const groups = new Map<number, GraphNode[]>();
    for (const node of nodes) {
      if (!numbers.has(node.community)) continue;
      const list = groups.get(node.community) ?? [];
      list.push(node);
      groups.set(node.community, list);
    }
    return [...groups.entries()].map(([community, list]) => {
      const points = list.map((node) => position.get(node.id)!);
      const cx = points.reduce((sum, point) => sum + point.x, 0) / points.length;
      const cy = points.reduce((sum, point) => sum + point.y, 0) / points.length;
      const reach = Math.max(...points.map((point) => Math.hypot(point.x - cx, point.y - cy) + point.r));
      return { community, label: `Grupo ${numbers.get(community)}`, cx, cy, r: reach + 16 };
    });
  }, [nodes, position]);

  const moveFocus = (fromId: string, step: number) => {
    const index = nodes.findIndex((node) => node.id === fromId);
    const next = nodes[(index + step + nodes.length) % nodes.length];
    if (next) nodeRefs.current.get(next.id)?.focus();
  };

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className={cn('block h-auto w-full', className)}
      role={interactive ? 'group' : undefined}
      aria-label={interactive ? 'Grafo de recuerdos' : undefined}
      aria-hidden={interactive ? undefined : true}
    >
      <g aria-hidden="true">
        {communities.map((item) => (
          <g key={item.community}>
            <circle
              cx={item.cx}
              cy={item.cy}
              r={item.r}
              className="fill-muted stroke-border"
              strokeWidth={2}
              strokeDasharray="6 6"
            />
            <text
              x={item.cx}
              y={Math.max(item.cy - item.r - 8, 20)}
              textAnchor="middle"
              fontSize={22}
              className="fill-muted-foreground font-semibold"
            >
              {item.label}
            </text>
          </g>
        ))}

        {edges.map((edge) => {
          const a = position.get(edge.source);
          const b = position.get(edge.target);
          if (!a || !b) return null;
          const bothIn = byId.get(edge.source)?.status === 'in' && byId.get(edge.target)?.status === 'in';
          return (
            <line
              key={`${edge.source}-${edge.target}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              className={cn(
                'transition-[stroke] duration-200 ease-standard',
                bothIn ? 'stroke-state-in' : 'stroke-muted-foreground',
              )}
              strokeOpacity={bothIn ? 0.8 : 0.45}
              strokeWidth={2 + edge.weight * 6}
              strokeDasharray={edge.weight === 0 ? '4 6' : undefined}
            />
          );
        })}
      </g>

      {nodes.map((node) => {
        const point = position.get(node.id)!;
        const memory = byId.get(node.id);
        const status = memory?.status ?? 'out';
        const pinned = memory?.pinned ?? false;
        const selected = node.id === selectedId;
        const focused = interactive && node.id === focusedId;
        const r = point.r;

        const shapeClass = cn(
          'transition-[fill,stroke] duration-200 ease-standard',
          status === 'in' && 'fill-state-in stroke-state-in',
          status === 'out' && 'fill-background stroke-state-out',
          status === 'archived' && 'fill-state-archived-soft stroke-state-archived',
        );
        const labelClass = cn(
          'pointer-events-none select-none font-semibold',
          status === 'in' && 'fill-background',
          status === 'out' && 'fill-state-out',
          status === 'archived' && 'fill-state-archived',
        );

        const label = memory
          ? `${node.id}, ${STATUS_LABEL[status]}, ${memory.tokens} tokens${pinned ? ', fijado' : ''}. ${memory.text}`
          : node.id;

        return (
          <g
            key={node.id}
            ref={(element) => {
              if (element) nodeRefs.current.set(node.id, element);
              else nodeRefs.current.delete(node.id);
            }}
            transform={`translate(${point.x} ${point.y})`}
            tabIndex={interactive ? 0 : undefined}
            role={interactive ? 'button' : undefined}
            aria-pressed={interactive ? selected : undefined}
            aria-label={interactive ? label : undefined}
            className={cn(interactive && 'cursor-pointer outline-none')}
            onClick={interactive ? () => onSelect?.(node.id) : undefined}
            onFocus={interactive ? () => setFocusedId(node.id) : undefined}
            onBlur={interactive ? () => setFocusedId((current) => (current === node.id ? null : current)) : undefined}
            onKeyDown={
              interactive
                ? (event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      onSelect?.(node.id);
                    } else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
                      event.preventDefault();
                      moveFocus(node.id, 1);
                    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
                      event.preventDefault();
                      moveFocus(node.id, -1);
                    }
                  }
                : undefined
            }
          >
            {selected && <circle r={r + 14} className="fill-violet-soft stroke-violet" strokeWidth={3} />}
            {focused && <circle r={r + 20} className="fill-none stroke-ring" strokeWidth={4} />}
            {status === 'archived' ? (
              <rect x={-r} y={-r} width={r * 2} height={r * 2} rx={6} strokeWidth={3} className={shapeClass} />
            ) : (
              <circle
                r={r}
                strokeWidth={3}
                strokeDasharray={status === 'out' ? '7 5' : undefined}
                className={shapeClass}
              />
            )}
            {pinned && <circle r={r + 6} className="fill-none stroke-violet" strokeWidth={3} />}
            <text textAnchor="middle" dominantBaseline="central" fontSize={20} className={labelClass}>
              {node.id}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** Leyenda del grafo: siempre visible, con forma y texto. */
export function GraphLegend({ className }: { className?: string }) {
  return (
    <ul className={cn('flex flex-wrap gap-x-4 gap-y-2 text-caption', className)}>
      <li className="flex items-center gap-2">
        <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true">
          <circle cx="10" cy="10" r="7" className="fill-state-in stroke-state-in" strokeWidth="2" />
        </svg>
        En la mochila
      </li>
      <li className="flex items-center gap-2">
        <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true">
          <circle cx="10" cy="10" r="7" className="fill-background stroke-state-out" strokeWidth="2" strokeDasharray="3 2.5" />
        </svg>
        Fuera
      </li>
      <li className="flex items-center gap-2">
        <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true">
          <rect x="3" y="3" width="14" height="14" rx="2" className="fill-state-archived-soft stroke-state-archived" strokeWidth="2" />
        </svg>
        Archivado
      </li>
      <li className="flex items-center gap-2">
        <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true">
          <circle cx="10" cy="10" r="8" className="fill-none stroke-violet" strokeWidth="2" />
        </svg>
        Fijado
      </li>
      <li className="flex items-center gap-2">
        <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true">
          <circle cx="10" cy="10" r="8" className="fill-violet-soft stroke-violet" strokeWidth="2" />
        </svg>
        Seleccionado
      </li>
      <li className="text-muted-foreground">Tamaño: importancia · Línea: parecido entre recuerdos</li>
    </ul>
  );
}
