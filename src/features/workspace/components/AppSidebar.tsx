import { Archive, GitCompareArrows, MessageSquare, Moon, Sun } from 'lucide-react';

import { MemoLogo } from '@/components/common/MemoLogo';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/hooks/use-theme';
import type { DataSource } from '@/domain/repositories/mochila.repository';
import {
  ChatSessionList,
  type ChatSessionItemView,
} from '@/features/workspace/components/ChatSessionList';
import {
  PassportSection,
  type PassportMemoryView,
} from '@/features/workspace/components/PassportSection';
import { SourceToggle } from '@/features/workspace/components/SourceToggle';
import { TokenBudgetCard } from '@/features/workspace/components/TokenBudgetCard';
import { cn } from '@/lib/utils';

export type WorkspaceSection = 'chat' | 'archive' | 'compare';

interface AppSidebarProps {
  activeSection: WorkspaceSection;
  source: DataSource;
  isExample: boolean;
  hideNumbers: boolean;
  sessions: readonly ChatSessionItemView[];
  activeSessionId: string | null;
  passportItems: readonly PassportMemoryView[];
  archivedCount: number | null;
  usedTokens: number | null;
  pinnedTokens: number;
  tokenBudget: number;
  budgetPresets: readonly number[];
  isLoading: boolean;
  onSelectSection: (section: WorkspaceSection) => void;
  onChangeSource: (source: DataSource) => void;
  onUnpinPassportItem: (id: string) => void;
  onChangeBudget: (nextBudget: number) => void;
  className?: string;
}

const NAV: ReadonlyArray<{ id: WorkspaceSection; label: string; icon: typeof MessageSquare }> = [
  { id: 'chat', label: 'Chat', icon: MessageSquare },
  { id: 'archive', label: 'Armario', icon: Archive },
  { id: 'compare', label: 'Top-K contra Mochila', icon: GitCompareArrows },
];

export function AppSidebar({
  activeSection,
  source,
  isExample,
  hideNumbers,
  sessions,
  activeSessionId,
  passportItems,
  archivedCount,
  usedTokens,
  pinnedTokens,
  tokenBudget,
  budgetPresets,
  isLoading,
  onSelectSection,
  onChangeSource,
  onUnpinPassportItem,
  onChangeBudget,
  className,
}: AppSidebarProps) {
  const { theme, toggle: toggleTheme } = useTheme();
  return (
    <div className={cn('flex h-full w-full flex-col bg-sidebar text-sidebar-foreground', className)}>
      <div className="flex items-center gap-3 px-4 pt-4 pb-3 pr-14 lg:pr-3">
        <MemoLogo />
        <div className="min-w-0 flex-1">
          <p className="text-title font-semibold">Memo</p>
          <p className="text-caption text-muted-foreground">Lleva solo lo importante</p>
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

      <div className="px-3 pb-3">
        <SourceToggle value={source} onChange={onChangeSource} />
      </div>

      <nav aria-label="Secciones" className="border-b border-border px-3 pb-3">
        <ul className="flex flex-col gap-1">
          {NAV.map((item) => {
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
      </nav>

      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto overscroll-contain px-3 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <TokenBudgetCard
          usedTokens={usedTokens}
          pinnedTokens={pinnedTokens}
          budget={tokenBudget}
          presets={budgetPresets}
          disabled={isLoading || hideNumbers}
          isExample={isExample}
          hideNumbers={hideNumbers}
          onChangeBudget={onChangeBudget}
        />
        <PassportSection items={passportItems} isLoading={isLoading} onUnpin={onUnpinPassportItem} />
        <ChatSessionList
          sessions={sessions}
          activeSessionId={activeSessionId}
          isLoading={isLoading}
          onSelectSession={() => onSelectSection('chat')}
        />
      </div>
    </div>
  );
}
