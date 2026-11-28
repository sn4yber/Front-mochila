import { Archive, ArrowRight, FileText, GitCompareArrows } from 'lucide-react';

import type { WorkspaceSection } from '@/features/workspace/components/AppSidebar';

interface ChatWelcomeScreenProps {
  onNavigate?: (section: WorkspaceSection) => void;
}

const SPECIFIC_ROUTES: ReadonlyArray<{
  section: Exclude<WorkspaceSection, 'chat'>;
  title: string;
  description: string;
  icon: typeof Archive;
}> = [
  {
    section: 'archive',
    title: 'Armario',
    description: 'Revisa, restaura o fija recuerdos archivados sin perder nada.',
    icon: Archive,
  },
  {
    section: 'compare',
    title: 'Comparar',
    description: 'Mide Sin MEMO vs Con MEMO con respuestas y tokens reales.',
    icon: GitCompareArrows,
  },
  {
    section: 'context',
    title: 'Compresor',
    description: 'Comprime PDFs, Word o textos largos eligiendo presupuesto y viendo cada frase.',
    icon: FileText,
  },
];

/** Bienvenida simple: presenta el chat como espacio general y enlaza a cada ruta específica. */
export function ChatWelcomeScreen({ onNavigate }: ChatWelcomeScreenProps) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex max-w-prose flex-col gap-3">
        <p className="text-caption font-semibold text-primary">Chat general · MEMO</p>
        <h2 className="text-[clamp(1.75rem,1.4rem+1.6vw,2.5rem)] leading-[1.2] font-semibold text-balance">
          Recordar todo sale caro. Olvidar sale peor.
        </h2>
        <p className="text-body text-muted-foreground">
          Aquí puedes conversar con MEMO y adjuntar documentos de forma general: la memoria, el
          perfil adaptativo y la compresión ocurren automáticamente. Si quieres trabajar algo más
          específico, pasa directo a cada ruta:
        </p>
      </div>

      <section aria-labelledby="rutas-especificas-titulo" className="flex flex-col gap-3">
        <h3
          id="rutas-especificas-titulo"
          className="text-caption font-semibold text-muted-foreground"
        >
          Herramientas específicas
        </h3>
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {SPECIFIC_ROUTES.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.section}>
                <button
                  type="button"
                  onClick={() => onNavigate?.(item.section)}
                  className="group flex h-full w-full cursor-pointer flex-col items-start gap-2 rounded-lg border border-border bg-card p-4 text-left transition-colors duration-150 ease-standard hover:border-primary"
                >
                  <div className="flex items-center gap-2 text-body font-semibold">
                    <Icon className="size-4 text-primary" aria-hidden="true" />
                    {item.title}
                  </div>
                  <p className="text-caption text-muted-foreground text-pretty">
                    {item.description}
                  </p>
                  <span className="mt-auto inline-flex items-center gap-1 pt-1 text-caption font-semibold text-primary">
                    Ir a {item.title}
                    <ArrowRight
                      className="size-3.5 motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-standard motion-safe:group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
