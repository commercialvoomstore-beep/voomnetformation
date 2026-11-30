import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { employeurCourant } from "@/lib/permissions";
import { STATUT_VALIDATION, TYPE_ETABLISSEMENT } from "@/lib/labels";
import { Badge } from "@/components/ui";
import { FormulaireEtablissement } from "./FormulaireEtablissement";

export const metadata: Metadata = { title: "Mon établissement" };

export default async function MonEtablissement() {
  const { employeur: e } = await employeurCourant();
  const villes = await prisma.ville.findMany({ orderBy: { ordre: "asc" }, include: { quartiers: { orderBy: { nom: "asc" } } } });
  const s = STATUT_VALIDATION[e.statutValidation];

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl">Mon établissement</h1>
        <Badge ton={s.ton} className="px-2.5 py-1 text-sm">{s.label}</Badge>
      </div>
      <div className="carte mt-6 p-5 sm:p-8">
        <FormulaireEtablissement
          types={Object.entries(TYPE_ETABLISSEMENT).map(([id, libelle]) => ({ id, libelle }))}
          villes={villes.map((v) => ({ ville: v.nom, quartiers: v.quartiers.map((q) => ({ id: q.id, nom: q.nom })) }))}
          initial={{
            nomEtablissement: e.nomEtablissement,
            type: e.type,
            adresse: e.adresse ?? "",
            quartierId: e.quartierId ?? "",
            rccm: e.rccm ?? "",
            description: e.description ?? "",
            contactNom: e.contactNom,
            contactFonction: e.contactFonction ?? "",
            contactTelephone: e.contactTelephone,
            contactEmail: e.contactEmail ?? "",
          }}
        />
      </div>
    </div>
  );
}
