import * as React from 'react';

import { cn } from '@/lib/utils';

/** Campo de 44 px, borde con contraste 3:1 y texto de 16 px (evita el zoom de iOS). */
function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        'flex h-11 w-full min-w-0 rounded-md border border-input bg-background px-3 text-body text-foreground transition-[border-color] duration-150 ease-standard placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground focus-visible:border-primary disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    />
  );
}

export { Input };
