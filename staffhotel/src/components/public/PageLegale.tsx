import type { ReactNode } from "react";
import { Alerte } from "@/components/ui";

export function PageLegale({ titre, majLe, children }: { titre: string; majLe: string; children: ReactNode }) {
  return (
    <div className="conteneur max-w-3xl py-12 sm:py-16">
      <h1 className="text-3xl">{titre}</h1>
      <p className="mt-1 text-sm text-texte-doux">Dernière mise à jour : {majLe}</p>
      <div className="mt-6">
        <Alerte ton="ambre">Contenu provisoire, à faire relire par un juriste avant la mise en ligne.</Alerte>
      </div>
      <div className="mt-8 space-y-6 leading-relaxed text-texte-doux [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:text-texte">{children}</div>
    </div>
  );
}
