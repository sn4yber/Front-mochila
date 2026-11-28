import { UserRound } from 'lucide-react';

interface AdaptiveProfileCardProps {
  profile: string;
  isLoading?: boolean;
}

/** Perfil adaptativo deducido por la IA (campo `perfil` de /api/estado y /api/chat). */
export function AdaptiveProfileCard({ profile, isLoading = false }: AdaptiveProfileCardProps) {
  return (
    <section
      aria-labelledby="perfil-titulo"
      className="flex flex-col gap-2 rounded-lg border border-border bg-background p-3"
    >
      <div className="flex items-center gap-2">
        <UserRound className="size-4 text-primary" aria-hidden="true" />
        <h2 id="perfil-titulo" className="text-caption font-semibold text-muted-foreground">
          Perfil adaptativo
        </h2>
      </div>

      {isLoading ? (
        <div className="h-10 rounded-md bg-muted" aria-busy="true" />
      ) : profile.trim() ? (
        <p className="text-caption leading-relaxed text-foreground text-pretty">{profile}</p>
      ) : (
        <p className="text-caption text-muted-foreground">
          Aún sin perfil. La IA deducirá tu rol, nivel técnico y estilo al conversar.
        </p>
      )}
    </section>
  );
}
