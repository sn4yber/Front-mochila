import { cn } from '@/lib/utils';

interface MemoLogoProps {
  className?: string;
}

/**
 * Logo de Memo: documento con la esquina doblada y dos recuerdos conectados.
 * Usa currentColor para adaptarse al modo claro y oscuro (por defecto, el azul principal).
 */
export function MemoLogo({ className }: MemoLogoProps) {
  return (
    <svg
      viewBox="200 180 620 660"
      aria-hidden="true"
      className={cn('size-8 shrink-0 text-primary', className)}
      fill="none"
    >
      <path
        d="M326 212H604L778 386V732A80 80 0 0 1 698 812H326A80 80 0 0 1 246 732V292A80 80 0 0 1 326 212Z"
        stroke="currentColor"
        strokeWidth="32"
        strokeLinejoin="round"
      />
      <path d="M610 222V352L626 368H768Z" fill="currentColor" />
      <path d="M626 368L430 535L624 692" stroke="currentColor" strokeWidth="28" strokeLinecap="round" />
      <circle cx="430" cy="535" r="94" fill="currentColor" />
      <circle cx="624" cy="692" r="56" fill="currentColor" />
    </svg>
  );
}
