import { Archive, FileText, GitCompareArrows, MessageSquare } from 'lucide-react';

import type { WorkspaceSection } from '@/features/workspace/components/AppSidebar';
import { cn } from '@/lib/utils';

interface MobileTabBarProps {
  active: WorkspaceSection;
  archivedCount: number | null;
  onSelect: (section: WorkspaceSection) => void;
}

const ITEMS: ReadonlyArray<{ id: WorkspaceSection; label: string; icon: typeof MessageSquare }> = [
  { id: 'chat', label: 'Chat', icon: MessageSquare },
  { id: 'archive', label: 'Armario', icon: Archive },
  { id: 'compare', label: 'Comparar', icon: GitCompareArrows },
  { id: 'context', label: 'Compresor', icon: FileText },
];

/** Barra inferior en pantallas angostas: 4 destinos principales al alcance del pulgar. */
export function MobileTabBar({ active, archivedCount, onSelect }: MobileTabBarProps) {
  return (
    <nav
      aria-label="Secciones"
      className="shrink-0 border-t border-border bg-background pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="grid grid-cols-4">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <li key={item.id}>
              <button
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelect(item.id)}
                className={cn(
                  'flex min-h-14 w-full cursor-pointer flex-col items-center justify-center gap-1 text-caption font-semibold transition-colors duration-150 ease-standard',
                  isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <span className="relative">
                  <Icon className="size-5" aria-hidden="true" />
                  {item.id === 'archive' && archivedCount !== null && archivedCount > 0 && (
                    <span className="absolute -top-1 -right-3 min-w-4 rounded-sm bg-muted px-1 text-caption leading-4 tabular text-foreground">
                      {archivedCount}
                    </span>
                  )}
                </span>
                {item.label}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
