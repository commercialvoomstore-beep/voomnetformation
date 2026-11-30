import type { Metadata } from "next";
import { Lock } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { employeurCourant } from "@/lib/permissions";
import { AVANTAGES } from "@/lib/labels";
import { LienBouton, Vide } from "@/components/ui";
import { FormulaireDemande } from "./FormulaireDemande";

export const metadata: Metadata = { title: "Nouvelle demande de personnel" };

export default async function NouvelleDemande() {
  const { employeur: e, valide } = await employeurCourant();

  if (!valide) {
    return (
      <Vide
        icone={Lock}
        titre="Compte en cours de validation"
        texte="Vous pourrez publier une demande de personnel dès que l'agence aura validé votre compte. En attendant, complétez la fiche de votre établissement."
        action={<LienBouton href="/employeur/etablissement" variante="contour">Compléter ma fiche</LienBouton>}
      />
    );
  }

  const [metiers, villes] = await Promise.all([
    prisma.metier.findMany({ where: { actif: true }, orderBy: { ordre: "asc" }, select: { id: true, libelle: true } }),
    prisma.ville.findMany({ orderBy: { ordre: "asc" }, include: { quartiers: { orderBy: { nom: "asc" } } } }),
  ]);

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl">Nouvelle demande de personnel</h1>
      <p className="mt-1 text-texte-doux">2 minutes suffisent. Les champs facultatifs aident votre conseiller à mieux cibler.</p>
      <div className="carte mt-6 p-5 sm:p-8">
        <FormulaireDemande
          metiers={metiers}
          villes={villes.map((v) => ({ ville: v.nom, quartiers: v.quartiers.map((q) => ({ id: q.id, nom: q.nom })) }))}
          avantages={AVANTAGES}
          quartierParDefaut={e.quartierId ?? ""}
        />
      </div>
    </div>
  );
}
