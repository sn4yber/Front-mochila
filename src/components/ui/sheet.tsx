import * as React from 'react';
import { X } from 'lucide-react';
import { Dialog as SheetPrimitive } from 'radix-ui';

import { cn } from '@/lib/utils';

/**
 * Panel lateral flotante (Radix Dialog): atrapa el foco, cierra con Escape y con el fondo.
 * Entra con fundido y 16 px desde su borde; con menos movimiento, solo fundido.
 */
function Sheet(props: React.ComponentProps<typeof SheetPrimitive.Root>) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />;
}

function SheetTitle({ className, ...props }: React.ComponentProps<typeof SheetPrimitive.Title>) {
  return <SheetPrimitive.Title className={cn('text-title font-semibold', className)} {...props} />;
}

function SheetDescription({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Description>) {
  return (
    <SheetPrimitive.Description
      className={cn('text-caption text-muted-foreground', className)}
      {...props}
    />
  );
}

interface SheetContentProps extends React.ComponentProps<typeof SheetPrimitive.Content> {
  side?: 'left' | 'right';
  closeLabel: string;
  /** Oculta el botón de cierre propio cuando el contenido ya trae uno. */
  hideClose?: boolean;
}

function SheetContent({
  side = 'right',
  className,
  children,
  closeLabel,
  hideClose = false,
  ...props
}: SheetContentProps) {
  return (
    <SheetPrimitive.Portal>
      <SheetPrimitive.Overlay className="fixed inset-0 z-40 bg-[#0f1220]/50 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:duration-200 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:duration-150" />
      <SheetPrimitive.Content
        data-slot="sheet-content"
        className={cn(
          'fixed inset-y-0 z-50 flex h-dvh w-full flex-col bg-background shadow-[0_16px_48px_rgb(15_18_32/0.24)] ease-enter data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:duration-300 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:duration-200 data-[state=closed]:ease-exit',
          side === 'right'
            ? 'right-0 max-w-md border-l border-border motion-safe:data-[state=open]:slide-in-from-right-4 motion-safe:data-[state=closed]:slide-out-to-right-4'
            : 'left-0 max-w-xs border-r border-border motion-safe:data-[state=open]:slide-in-from-left-4 motion-safe:data-[state=closed]:slide-out-to-left-4',
          className,
        )}
        {...props}
      >
        {children}
        {!hideClose && (
          <SheetPrimitive.Close className="absolute top-2 right-2 inline-flex size-11 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 ease-standard hover:bg-muted hover:text-foreground">
            <X className="size-5" aria-hidden="true" />
            <span className="sr-only">{closeLabel}</span>
          </SheetPrimitive.Close>
        )}
      </SheetPrimitive.Content>
    </SheetPrimitive.Portal>
  );
}

const SheetClose = SheetPrimitive.Close;

export { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle };
