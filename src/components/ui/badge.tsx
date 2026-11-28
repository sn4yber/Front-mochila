import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';

import { cn } from '@/lib/utils';

/** Etiqueta: radio 4, 13 px. Los estados usan color semántico más texto, nunca solo color. */
const badgeVariants = cva(
  'inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden whitespace-nowrap rounded-sm border px-2 py-0.5 text-caption font-semibold [&>svg]:pointer-events-none [&>svg]:size-3.5',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-primary-soft text-primary',
        outline: 'border-border bg-background text-foreground',
        muted: 'border-border bg-muted text-muted-foreground',
        in: 'border-state-in/40 bg-state-in-soft text-state-in',
        out: 'border-state-out/40 bg-state-out-soft text-state-out',
        archived: 'border-state-archived/40 bg-state-archived-soft text-state-archived',
        pinned: 'border-violet/40 bg-violet-soft text-violet',
        destructive: 'border-destructive/40 bg-destructive-soft text-destructive',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

function Badge({
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<'span'> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'span';

  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
