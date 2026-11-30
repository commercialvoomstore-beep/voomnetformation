import { Construction } from "lucide-react";
import { Logo } from "./Logo";
import { Deconnexion } from "@/components/auth/Deconnexion";

/** Page d'attente utilisée tant que l'espace n'est pas construit (étapes suivantes). */
export function EspaceProvisoire({ titre, etape, qui }: { titre: string; etape: string; qui: string }) {
  return (
    <div className="min-h-dvh">
      <header className="border-b border-bordure bg-surface">
        <div className="conteneur flex h-16 items-center justify-between">
          <Logo />
          <Deconnexion className="text-texte-doux hover:text-texte" />
        </div>
      </header>
      <main className="conteneur py-16">
        <div className="carte mx-auto max-w-xl p-8 text-center">
          <Construction className="mx-auto size-10 text-accent" aria-hidden />
          <h1 className="mt-4 text-2xl">{titre}</h1>
          <p className="mt-2 text-texte-doux">Connecté(e) : {qui}</p>
          <p className="mt-4 text-sm text-texte-doux">Cet espace sera livré à l&apos;{etape}.</p>
        </div>
      </main>
    </div>
  );
}
