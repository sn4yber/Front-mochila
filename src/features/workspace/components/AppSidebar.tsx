import * as React from 'react';
import {
  Archive,
  FileText,
  GitCompareArrows,
  MessageSquare,
  Moon,
  Sun,
  Trash2,
} from 'lucide-react';

import { MemoLogo } from '@/components/common/MemoLogo';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { AdaptiveProfileCard } from '@/features/workspace/components/AdaptiveProfileCard';
import {
  PassportSection,
  type PassportMemoryView,
} from '@/features/workspace/components/PassportSection';
import { TokenBudgetCard } from '@/features/workspace/components/TokenBudgetCard';
import { useTheme } from '@/hooks/use-theme';
import { plural } from '@/lib/format';
import { cn } from '@/lib/utils';

export type WorkspaceSection = 'chat' | 'archive' | 'compare' | 'context';

interface AppSidebarProps {
  activeSection: WorkspaceSection;
  modelo: string;
  profile: string;
  totalMemories: number;
  turnCount: number;
  passportItems: readonly PassportMemoryView[];
  archivedCount: number | null;
  usedTokens: number | null;
  pinnedTokens: number;
  tokenBudget: number;
  isLoading: boolean;
  isClearing: boolean;
  onSelectSection: (section: WorkspaceSection) => void;
  onUnpinPassportItem: (id: string) => void;
  onClearAll: () => Promise<void>;
  className?: string;
}

const GENERAL_NAV: ReadonlyArray<{
  id: WorkspaceSection;
  label: string;
  icon: typeof MessageSquare;
}> = [{ id: 'chat', label: 'Chat', icon: MessageSquare }];

const SPECIFIC_NAV: ReadonlyArray<{
  id: WorkspaceSection;
  label: string;
  icon: typeof MessageSquare;
}> = [
  { id: 'archive', label: 'Armario', icon: Archive },
  { id: 'compare', label: 'Comparar', icon: GitCompareArrows },
  { id: 'context', label: 'Compresor', icon: FileText },
];

export function AppSidebar({
  activeSection,
  modelo,
  profile,
  totalMemories,
  turnCount,
  passportItems,
  archivedCount,
  usedTokens,
  pinnedTokens,
  tokenBudget,
  isLoading,
  isClearing,
  onSelectSection,
  onUnpinPassportItem,
  onClearAll,
  className,
}: AppSidebarProps) {
  const { theme, toggle: toggleTheme } = useTheme();
  const [confirmOpen, setConfirmOpen] = React.useState(false);

  const handleConfirmClear = async () => {
    await onClearAll();
    setConfirmOpen(false);
  };

  return (
    <div className={cn('flex h-full w-full flex-col bg-sidebar text-sidebar-foreground', className)}>
      <div className="flex items-center gap-3 px-4 pt-4 pb-3 pr-14 lg:pr-3">
        <MemoLogo />
        <div className="min-w-0 flex-1">
          <p className="text-title font-semibold">MEMO</p>
          <p className="text-caption text-muted-foreground">Recuerda lo importante</p>
        </div>
        <Button
          variant="outline"
          size="icon"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          title={theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
        >
          {theme === 'dark' ? (
            <Sun className="size-5" aria-hidden="true" />
          ) : (
            <Moon className="size-5" aria-hidden="true" />
          )}
        </Button>
      </div>

      <nav aria-label="Secciones" className="flex flex-col gap-3 border-b border-border px-3 pb-3">
        <div className="flex flex-col gap-1">
          <p className="px-3 text-[0.6875rem] font-semibold tracking-wide text-muted-foreground uppercase">
            General
          </p>
          <ul className="flex flex-col gap-1">
            {GENERAL_NAV.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => onSelectSection(item.id)}
                    className={cn(
                      'flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-md px-3 text-caption font-semibold transition-colors duration-150 ease-standard',
                      isActive
                        ? 'bg-primary-soft text-primary'
                        : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <Icon className="size-4" aria-hidden="true" />
                      {item.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex flex-col gap-1">
          <p className="px-3 text-[0.6875rem] font-semibold tracking-wide text-muted-foreground uppercase">
            Herramientas específicas
          </p>
          <ul className="flex flex-col gap-1">
            {SPECIFIC_NAV.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => onSelectSection(item.id)}
                    className={cn(
                      'flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-md px-3 text-caption font-semibold transition-colors duration-150 ease-standard',
                      isActive
                        ? 'bg-primary-soft text-primary'
                        : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <Icon className="size-4" aria-hidden="true" />
                      {item.label}
                    </span>
                    {item.id === 'archive' && archivedCount !== null && (
                      <span className="tabular" aria-label={`${archivedCount} archivados`}>
                        {archivedCount}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overscroll-contain px-3 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <TokenBudgetCard
          modelo={modelo}
          usedTokens={usedTokens}
          pinnedTokens={pinnedTokens}
          budget={tokenBudget}
          isLoading={isLoading}
        />

        <AdaptiveProfileCard profile={profile} isLoading={isLoading} />

        <PassportSection
          items={passportItems}
          isLoading={isLoading}
          onUnpin={onUnpinPassportItem}
        />

        <section
          aria-label="Resumen de memoria"
          className="mt-auto flex flex-col gap-2 border-t border-border pt-4"
        >
          <p className="px-1 text-caption text-muted-foreground tabular">
            {plural(totalMemories, 'recuerdo guardado', 'recuerdos guardados')} ·{' '}
            {plural(turnCount, 'turno', 'turnos')}
          </p>

          <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                disabled={isLoading || isClearing || (totalMemories === 0 && turnCount === 0 && !profile)}
                className="w-full justify-start text-destructive hover:border-destructive hover:text-destructive"
              >
                <Trash2 className="size-4" aria-hidden="true" />
                Reiniciar memoria
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>¿Borrar toda la memoria del servidor?</DialogTitle>
                <DialogDescription>
                  Esta acción llama a DELETE /api/memoria y elimina todos los recuerdos guardados,
                  el perfil adaptativo y el historial reciente. No se puede deshacer.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline" disabled={isClearing}>
                    Cancelar
                  </Button>
                </DialogClose>
                <Button
                  variant="destructive"
                  disabled={isClearing}
                  onClick={() => void handleConfirmClear()}
                >
                  {isClearing ? 'Borrando…' : 'Sí, borrar todo'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </section>
      </div>
    </div>
  );
}
