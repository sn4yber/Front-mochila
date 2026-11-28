import * as React from 'react';

import { cn } from '@/lib/utils';

interface MeterProps extends Omit<React.ComponentProps<'div'>, 'children'> {
  /** Valor actual. */
  value: number;
  /** Máximo (por ejemplo, el presupuesto). */
  max: number;
  /** Texto para lectores de pantalla, por ejemplo «Tokens usados». */
  label: string;
  /** Texto del valor, por ejemplo «62 de 80 tokens». */
  valueText?: string;
  /** Parte rayada (fijados) desde el inicio, en las mismas unidades que value. */
  pinnedValue?: number;
  indicatorClassName?: string;
}

/**
 * Medidor de peso con role="meter". La barra crece con scaleX (solo transform),
 * 300 ms con la curva estándar. Con menos movimiento el cambio es inmediato.
 */
function Meter({
  value,
  max,
  label,
  valueText,
  pinnedValue = 0,
  className,
  indicatorClassName,
  ...props
}: MeterProps) {
  const safeMax = max > 0 ? max : 1;
  const fill = Math.min(1, Math.max(0, value / safeMax));
  const pinnedFill = Math.min(fill, Math.max(0, pinnedValue / safeMax));

  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(value, max)}
      aria-valuetext={valueText}
      data-slot="meter"
      className={cn('relative h-2 w-full overflow-hidden rounded-sm bg-border', className)}
      {...props}
    >
      <div
        className={cn(
          'absolute inset-0 origin-left bg-state-in motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-standard',
          indicatorClassName,
        )}
        style={{ transform: `scaleX(${fill})` }}
      />
      {pinnedValue > 0 && (
        <div
          className="stripes-pinned absolute inset-0 origin-left motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-standard"
          style={{ transform: `scaleX(${pinnedFill})` }}
        />
      )}
    </div>
  );
}

export { Meter };
