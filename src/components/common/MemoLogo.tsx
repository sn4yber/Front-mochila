import { Backpack } from 'lucide-react';

import { cn } from '@/lib/utils';

interface MemoLogoProps {
  className?: string;
}

/**
 * Marcador del logo de Memo: cuadrado azul redondeado con un ícono.
 * // TODO logo: reemplazar por el logo definitivo cuando esté listo (y el favicon).
 */
export function MemoLogo({ className }: MemoLogoProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground',
        className,
      )}
    >
      <Backpack className="size-4" strokeWidth={2} />
    </span>
  );
}
