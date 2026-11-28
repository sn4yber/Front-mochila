import { cn } from '@/lib/utils';

interface SampleStampProps {
  className?: string;
}

/** Sello punteado: visible mientras los números sean de ejemplo. */
export function SampleStamp({ className }: SampleStampProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center whitespace-nowrap rounded-sm border border-dashed border-violet px-2 py-0.5 text-caption font-semibold text-violet',
        className,
      )}
    >
      Datos de ejemplo
    </span>
  );
}
