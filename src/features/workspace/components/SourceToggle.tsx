import type { DataSource } from '@/domain/repositories/mochila.repository';
import { cn } from '@/lib/utils';

interface SourceToggleProps {
  value: DataSource;
  onChange: (source: DataSource) => void;
  className?: string;
}

const OPTIONS: ReadonlyArray<{ id: DataSource; label: string }> = [
  { id: 'example', label: 'Datos de ejemplo' },
  { id: 'real', label: 'Datos reales' },
];

/** Interruptor de origen de datos. */
export function SourceToggle({ value, onChange, className }: SourceToggleProps) {
  return (
    <div
      role="group"
      aria-label="Origen de los datos"
      className={cn('grid grid-cols-2 gap-1 rounded-md border border-input bg-background p-1', className)}
    >
      {OPTIONS.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={value === option.id}
          onClick={() => onChange(option.id)}
          className={cn(
            'min-h-11 cursor-pointer rounded-sm px-2 text-caption font-semibold transition-colors duration-150 ease-standard',
            value === option.id
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:bg-muted hover:text-foreground',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
