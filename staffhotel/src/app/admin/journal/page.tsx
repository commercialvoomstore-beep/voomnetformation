import type { Metadata } from "next";
import Link from "next/link";
import { exigerRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDateHeure } from "@/lib/format";

export const metadata: Metadata = { title: "Journal d'activité" };

/** Traduit les codes d'action en phrases lisibles. */
const ACTIONS: Record<string, string> = {
  CONNEXION: "Connexion",
  INSCRIPTION_CANDIDAT: "Inscription candidat",
  INSCRIPTION_EMPLOYEUR: "Inscription employeur",
  CANDIDATURE_ENVOYEE: "Candidature envoyée",
  CANDIDATURE_RETIREE: "Candidature retirée",
  DOCUMENT_DEPOSE: "Document déposé",
  DOCUMENT_VALIDE: "Document validé",
  DOCUMENT_REFUSE: "Document refusé",
  DEMANDE_CREEE: "Demande de personnel créée",
  CANDIDAT_VERIFIE: "Profil vérifié",
  CANDIDAT_EN_COURS: "Profil passé « en cours »",
  CANDIDAT_NON_VERIFIE: "Profil passé « non vérifié »",
  CANDIDAT_REFUSE: "Profil refusé",
  REFERENCE_VERIFIEE: "Référence vérifiée",
  REFERENCE_ANNULEE: "Référence dé-vérifiée",
  EMPLOYEUR_VALIDE: "Employeur validé",
  EMPLOYEUR_REFUSE: "Employeur refusé",
  CANDIDAT_PROPOSE: "Candidat proposé à l'employeur",
  COORDONNEES_ACCORDEES: "Coordonnées accordées",
  CONSEILLER_ASSIGNE: "Conseiller assigné",
  OFFRE_PUBLIEE: "Offre publiée",
  OFFRE_DEPUBLIEE: "Offre retirée",
  PLACEMENT_CONFIRME: "Placement confirmé",
  PLACEMENT_PERIODE_ESSAI: "Prise de poste",
  PLACEMENT_DEFINITIF: "Placement définitif",
  PLACEMENT_ROMPU_PERIODE_ESSAI: "Période d'essai rompue",
  FACTURE_PAYEE: "Facture payée",
  FACTURE_ANNULEE: "Facture annulée",
  COMPTE_SUSPENDU: "Compte suspendu",
  COMPTE_REACTIVE: "Compte réactivé",
  MEMBRE_CREE: "Membre de l'agence créé",
};

const LIENS: Record<string, (id: string) => string> = {
  CANDIDAT: (id) => `/admin/candidats/${id}`,
  DEMANDE: (id) => `/admin/demandes/${id}`,
};

export default async function Journal({ searchParams }: { searchParams: Promise<{ connexions?: string }> }) {
  await exigerRole("ADMIN");
  const { connexions } = await searchParams;
  const lignes = await prisma.journalActivite.findMany({
    where: connexions === "1" ? {} : { action: { not: "CONNEXION" } },
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { user: { select: { role: true, email: true, conseiller: { select: { prenom: true, nom: true } }, candidat: { select: { prenom: true, nom: true } }, employeur: { select: { nomEtablissement: true } } } } },
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl">Journal d&apos;activité</h1>
          <p className="mt-1 text-texte-doux">200 dernières actions. Les changements de statut détaillés sont dans l&apos;historique de chaque demande.</p>
        </div>
        <Link href={connexions === "1" ? "/admin/journal" : "/admin/journal?connexions=1"} className="lien text-sm">
          {connexions === "1" ? "Masquer les connexions" : "Afficher aussi les connexions"}
        </Link>
      </div>
      <div className="carte overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-creme text-left">
            <tr>
              <th className="px-4 py-3 font-semibold">Date</th>
              <th className="px-4 py-3 font-semibold">Qui</th>
              <th className="px-4 py-3 font-semibold">Action</th>
              <th className="px-4 py-3 font-semibold">Cible</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-bordure">
            {lignes.map((l) => {
              const u = l.user;
              const qui = !u ? "Système" : u.conseiller ? `${u.conseiller.prenom} ${u.conseiller.nom}` : u.candidat ? `${u.candidat.prenom} ${u.candidat.nom}` : u.employeur?.nomEtablissement ?? u.email ?? "—";
              const lien = l.cibleType && l.cibleId && LIENS[l.cibleType]?.(l.cibleId);
              return (
                <tr key={l.id}>
                  <td className="px-4 py-2.5 whitespace-nowrap text-texte-doux">{formatDateHeure(l.createdAt)}</td>
                  <td className="px-4 py-2.5">{qui}</td>
                  <td className="px-4 py-2.5 font-medium">{ACTIONS[l.action] ?? l.action}</td>
                  <td className="px-4 py-2.5">{lien ? <Link href={lien} className="lien">Voir</Link> : <span className="text-texte-doux">{l.cibleType?.toLowerCase() ?? "—"}</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
