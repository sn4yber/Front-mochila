import { PlugZap } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface RealDataNoticeProps {
  onUseExample: () => void;
  className?: string;
}

/** Aviso de «Datos reales»: no se muestra ningún número mientras el núcleo no esté conectado. */
export function RealDataNotice({ onUseExample, className }: RealDataNoticeProps) {
  return (
    <div
      role="status"
      className={cn('flex max-w-prose flex-col items-start gap-3 rounded-lg border border-border p-6', className)}
    >
      <PlugZap className="size-6 text-muted-foreground" aria-hidden="true" />
      <h2 className="text-title font-semibold">El núcleo de Memo no está conectado</h2>
      <p className="text-body text-muted-foreground">
        En Datos reales solo mostramos números medidos por el núcleo. Cuando el backend esté
        conectado, aquí verás sus resultados. Mientras tanto, no inventamos cifras.
      </p>
      <Button variant="outline" onClick={onUseExample}>
        Volver a datos de ejemplo
      </Button>
    </div>
  );
}
