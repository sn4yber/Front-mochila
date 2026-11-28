import * as React from 'react';
import { GitCompareArrows, Menu, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ArchiveClosetView } from '@/features/archive/components/ArchiveClosetView';
import { ChatPanel } from '@/features/chat/components/ChatPanel';
import { TokenInspectorPanel } from '@/features/inspector/components/TokenInspectorPanel';
import {
  AppSidebar,
  type WorkspaceSection,
} from '@/features/workspace/components/AppSidebar';

export function MochilaWorkspace() {
  const [activeSection, setActiveSection] = React.useState<WorkspaceSection>('chat');
  const [inspectorOpen, setInspectorOpen] = React.useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  return (
    <TooltipProvider>
      <div className="relative flex h-screen w-screen overflow-hidden bg-background text-foreground">
        <Button
          variant="outline"
          size="icon"
          className="fixed top-3 left-3 z-40 size-8 lg:hidden"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label="Abrir menu lateral"
        >
          {mobileMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
        </Button>

        <div
          className={`${
            mobileMenuOpen ? 'fixed inset-y-0 left-0 z-30 shadow-xl' : 'hidden'
          } h-full lg:static lg:block lg:shadow-none`}
        >
          <AppSidebar
            activeSection={activeSection}
            onSelectSection={(section) => {
              setActiveSection(section);
              setMobileMenuOpen(false);
            }}
          />
        </div>

        <main className="flex min-w-0 flex-1 flex-col">
          {activeSection === 'chat' && (
            <ChatPanel
              inspectorOpen={inspectorOpen}
              onToggleInspector={() => setInspectorOpen((prev) => !prev)}
            />
          )}

          {activeSection === 'archive' && <ArchiveClosetView />}

          {activeSection === 'compare' && (
            <section className="flex h-full min-w-0 flex-1 flex-col bg-background">
              <header className="flex h-14 shrink-0 items-center border-b border-border/80 px-6">
                <h1 className="text-sm font-semibold tracking-tight text-foreground">
                  Comparador Top-K vs MOCHILA
                </h1>
              </header>
              <div className="flex flex-1 items-center justify-center p-6">
                <Card className="w-full max-w-md border-dashed py-10 text-center">
                  <CardContent className="flex flex-col items-center gap-2">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                      <GitCompareArrows className="size-5" />
                    </div>
                    <p className="text-sm font-semibold text-foreground">
                      Comparador pendiente de backend
                    </p>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      Aqui se compararan los resultados y metricas de Top-K frente a MOCHILA usando
                      los contratos reales del backend.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </section>
          )}
        </main>

        {activeSection === 'chat' && inspectorOpen && (
          <div className="hidden h-full md:block">
            <TokenInspectorPanel />
          </div>
        )}
      </div>
    </TooltipProvider>
  );
}
