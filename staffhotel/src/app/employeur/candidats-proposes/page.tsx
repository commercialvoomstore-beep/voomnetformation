import type { Metadata } from "next";
import { Lock, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { employeurCourant, propositionsPourEmployeur } from "@/lib/permissions";
import { PROPOSITIONS_VISIBLES_EMPLOYEUR } from "@/lib/pipeline";
import { Bouton, Vide } from "@/components/ui";
import { CarteCandidatPropose } from "@/components/employeur/CarteCandidatPropose";

export const metadata: Metadata = { title: "Candidats proposés" };

export default async function CandidatsProposes({ searchParams }: { searchParams: Promise<{ demande?: string; ecartes?: string }> }) {
  const { employeur: e, valide } = await employeurCourant();
  const sp = await searchParams;

  if (!valide) {
    return <Vide icone={Lock} titre="Compte en cours de validation" texte="Les candidats proposés par l'agence seront visibles dès la validation de votre compte." />;
  }

  const [propositions, demandes] = await Promise.all([
    propositionsPourEmployeur(e.userId, { demandeId: sp.demande || undefined, inclureEcartes: sp.ecartes === "1" }),
    prisma.demandePersonnel.findMany({
      where: { employeurId: e.userId, propositions: { some: { statut: { in: PROPOSITIONS_VISIBLES_EMPLOYEUR } } } },
      orderBy: { createdAt: "desc" },
      select: { id: true, intitule: true, reference: true },
    }),
  ]);
  const lieu = [e.nomEtablissement, e.quartier?.nom].filter(Boolean).join(", ");

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl">Candidats proposés</h1>
        <p className="mt-1 text-texte-doux">
          Profils présélectionnés par votre conseiller. Les coordonnées s&apos;affichent dès que l&apos;agence donne son accord.
        </p>
      </div>

      <form className="carte flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
        <label htmlFor="demande" className="text-sm font-medium sm:shrink-0">Demande</label>
        <select id="demande" name="demande" defaultValue={sp.demande ?? ""} className="champ sm:max-w-md">
          <option value="">Toutes mes demandes</option>
          {demandes.map((d) => <option key={d.id} value={d.id}>{d.intitule} ({d.reference})</option>)}
        </select>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="ecartes" value="1" defaultChecked={sp.ecartes === "1"} className="size-4 accent-primaire" />
          Afficher les candidats écartés
        </label>
        <Bouton type="submit" variante="contour" taille="sm" className="sm:ml-auto">Filtrer</Bouton>
      </form>

      {propositions.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {propositions.map((p) => <CarteCandidatPropose key={p.id} p={p} lieuParDefaut={lieu} />)}
        </div>
      ) : (
        <Vide icone={Users} titre="Aucun candidat pour ce filtre" />
      )}
    </div>
  );
}
