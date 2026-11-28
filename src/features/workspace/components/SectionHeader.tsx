import * as React from 'react';
import { Menu } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface SectionHeaderProps {
  title: string;
  /** Id del título: el workspace le pasa el foco al cambiar de sección. */
  titleId: string;
  subtitle?: React.ReactNode;
  onOpenMenu: () => void;
  actions?: React.ReactNode;
  className?: string;
}

/** Encabezado de sección: menú en pantallas angostas, título enfocable y acciones. */
export function SectionHeader({ title, titleId, subtitle, onOpenMenu, actions, className }: SectionHeaderProps) {
  return (
    <header
      className={cn(
        'flex min-h-16 shrink-0 items-center gap-2 border-b border-border px-2 py-2 sm:px-4 lg:px-6',
        className,
      )}
    >
      <Button variant="ghost" size="icon" className="lg:hidden" onClick={onOpenMenu} aria-label="Abrir el menú">
        <Menu className="size-5" aria-hidden="true" />
      </Button>
      <div className="min-w-0 flex-1">
        <h1 id={titleId} tabIndex={-1} className="truncate text-title font-semibold outline-none focus-visible:outline-2">
          {title}
        </h1>
        {subtitle && <div className="truncate text-caption text-muted-foreground">{subtitle}</div>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </header>
  );
}
