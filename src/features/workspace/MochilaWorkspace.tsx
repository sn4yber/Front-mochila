import * as React from 'react';
import { AlertCircle, GitCompareArrows, Menu, RefreshCw, X } from 'lucide-react';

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

interface MochilaWorkspaceProps {
  /** Banner opcional para errores de red o fallback en Etapa 2 */
  errorMessage?: string | null;
  onRetryConnection?: () => void;
}

export function MochilaWorkspace({
  errorMessage = null,
  onRetryConnection,
}: MochilaWorkspaceProps) {
  const [activeSection, setActiveSection] = React.useState<WorkspaceSection>('chat');
  const [inspectorOpen, setInspectorOpen] = React.useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  return (
    <TooltipProvider>
      <div className="relative flex h-screen w-screen overflow-hidden bg-background text-foreground">
        {/* Boton de menu movil */}
        <Button
          variant="outline"
          size="icon"
          className="fixed top-3 left-3 z-40 size-8 lg:hidden"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label={mobileMenuOpen ? 'Cerrar menu lateral' : 'Abrir menu lateral'}
        >
          {mobileMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
        </Button>

        {/* Backdrop movil */}
        {mobileMenuOpen && (
          <button
            type="button"
            aria-label="Cerrar menu"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 z-20 bg-black/30 backdrop-blur-[1px] lg:hidden"
          />
        )}

        {/* Columna izquierda: Sidebar */}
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

        {/* Columna central */}
        <main className="flex min-w-0 flex-1 flex-col">
          {errorMessage && (
            <div
              role="alert"
              className="flex items-center justify-between gap-3 border-b border-destructive/20 bg-destructive/10 px-4 py-2 text-xs text-destructive"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="size-3.5 shrink-0" />
                <span>{errorMessage}</span>
              </div>
              {onRetryConnection && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 gap-1 px-2 text-xs text-destructive hover:bg-destructive/10"
                  onClick={onRetryConnection}
                >
                  <RefreshCw className="size-3" />
                  Reintentar
                </Button>
              )}
            </div>
          )}

          {activeSection === 'chat' && (
            <ChatPanel
              inspectorOpen={inspectorOpen}
              onToggleInspector={() => setInspectorOpen((prev) => !prev)}
            />
          )}

          {activeSection === 'archive' && <ArchiveClosetView />}

          {activeSection === 'compare' && (
            <section className="flex h-full min-w-0 flex-1 flex-col bg-background">
              <header className="flex h-14 shrink-0 items-center border-b border-border/80 px-6 pl-14 lg:pl-6">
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
                      Espacio reservado para la comparativa de metricas Top-K frente a MOCHILA.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </section>
          )}
        </main>

        {/* Columna derecha: Inspector (espacio Dev 2) */}
        {activeSection === 'chat' && inspectorOpen && (
          <div className="hidden h-full md:block">
            <TokenInspectorPanel />
          </div>
        )}
      </div>
    </TooltipProvider>
  );
}
