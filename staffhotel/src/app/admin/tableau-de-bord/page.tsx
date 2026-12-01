import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUp, Building2, CheckCircle2, Coins, FileText, Network, ShieldCheck, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { exigerRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DEMANDES_EN_COURS, ORDRE_PIPELINE } from "@/lib/pipeline";
import { formatFCFA, depuis } from "@/lib/format";
import { cx } from "@/components/ui";
import { Kanban, selectCarteKanban, type Colonne } from "@/components/admin/Kanban";

export const metadata: Metadata = { title: "Tableau de bord agence" };

const COLONNES_APERCU: Colonne[] = [
  { titre: "Demande reçue", statuts: ["DEMANDE_RECUE", "VALIDEE"], ton: "primaire" },
  { titre: "Recherche en cours", statuts: ["RECHERCHE_EN_COURS"], ton: "accent" },
  { titre: "Candidats proposés", statuts: ["CANDIDATS_PROPOSES"], ton: "primaire" },
  { titre: "Entretien", statuts: ["ENTRETIEN_PLANIFIE", "ENTRETIEN_EFFECTUE", "OFFRE_FAITE"], ton: "accent" },
  { titre: "Placement confirmé", statuts: ["PLACEMENT_CONFIRME", "PERIODE_ESSAI", "PLACEMENT_DEFINITIF"], ton: "succes" },
  { titre: "Clôturé", statuts: ["CLOTURE"], ton: "neutre" },
];

function Kpi({ icone: I, valeur, libelle, evolution, ton = "primaire" }: { icone: LucideIcon; valeur: string | number; libelle: string; evolution?: string; ton?: "primaire" | "succes" | "accent" }) {
  return (
    <div className={cx("carte p-4 sm:p-5", ton === "succes" && "bg-succes-50")}>
      <span className={cx("flex size-12 items-center justify-center rounded-full text-white", { primaire: "bg-primaire", succes: "bg-succes", accent: "bg-accent" }[ton])}>
        <I className="size-6" aria-hidden />
      </span>
      <p className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">{valeur}</p>
      <p className="text-sm text-texte-doux">{libelle}</p>
      {evolution && <p className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-succes"><ArrowUp className="size-4" aria-hidden />{evolution}</p>}
    </div>
  );
}

export default async function TableauDeBordAgence() {
  const u = await exigerRole("ADMIN", "CONSEILLER");
  const estAdmin = u.role === "ADMIN";
  const debutMois = new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), 1));
  const ceMois = { gte: debutMois };

  const [inscrits, inscritsMois, verifies, verifiesMois, employeurs, employeursMois, enCours, demandesTraitees, demandesPlacees, commissions, cartes, aVerifier, aValider, recues] =
    await Promise.all([
      prisma.candidat.count(),
      prisma.candidat.count({ where: { createdAt: ceMois } }),
      prisma.candidat.count({ where: { statutVerification: "VERIFIE" } }),
      prisma.candidat.count({ where: { dateVerification: ceMois } }),
      prisma.employeur.count({ where: { statutValidation: "VALIDE" } }),
      prisma.employeur.count({ where: { valideAt: ceMois } }),
      prisma.demandePersonnel.count({ where: { statut: { in: DEMANDES_EN_COURS } } }),
      prisma.demandePersonnel.count({ where: { statut: { not: "DEMANDE_RECUE" }, historique: { none: { commentaire: "Annulée par l'employeur" } } } }),
      prisma.demandePersonnel.count({ where: { propositions: { some: { placement: { isNot: null } } } } }),
      prisma.facture.aggregate({ where: { dateEmission: ceMois, statut: { not: "ANNULEE" } }, _sum: { montant: true } }),
      prisma.demandePersonnel.findMany({ select: selectCarteKanban, orderBy: [{ urgence: "desc" }, { statutChangeAt: "asc" }] }),
      prisma.candidat.findMany({ where: { statutVerification: "EN_COURS" }, orderBy: { updatedAt: "asc" }, take: 5, select: { userId: true, prenom: true, nom: true, updatedAt: true } }),
      estAdmin ? prisma.employeur.findMany({ where: { statutValidation: "EN_ATTENTE" }, orderBy: { createdAt: "asc" }, take: 5, select: { userId: true, nomEtablissement: true, createdAt: true } }) : [],
      prisma.demandePersonnel.findMany({ where: { statut: "DEMANDE_RECUE" }, orderBy: [{ urgence: "desc" }, { createdAt: "asc" }], take: 5, select: { id: true, intitule: true, urgence: true, createdAt: true, employeur: { select: { nomEtablissement: true } } } }),
    ]);
  const taux = demandesTraitees ? Math.round((demandesPlacees / demandesTraitees) * 100) : 0;
  // Tri du kanban dans l'ordre du pipeline
  cartes.sort((a, b) => ORDRE_PIPELINE.indexOf(a.statut) - ORDRE_PIPELINE.indexOf(b.statut));

  const aTraiter = [
    ...recues.map((d) => ({ href: `/admin/demandes/${d.id}`, titre: `${d.employeur.nomEtablissement} : ${d.intitule}`, type: d.urgence === "URGENTE" ? "Demande urgente" : "Nouvelle demande", quand: d.createdAt, urgent: d.urgence === "URGENTE" })),
    ...aValider.map((e) => ({ href: "/admin/employeurs?statut=EN_ATTENTE", titre: e.nomEtablissement, type: "Employeur à valider", quand: e.createdAt, urgent: false })),
    ...aVerifier.map((c) => ({ href: `/admin/candidats/${c.userId}`, titre: `${c.prenom} ${c.nom}`, type: "Profil à vérifier", quand: c.updatedAt, urgent: false })),
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl sm:text-4xl">Tableau de bord général</h1>
        <p className="mt-1 text-lg text-texte-doux">Vue d&apos;ensemble de l&apos;activité de l&apos;agence</p>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-6">
        <Kpi icone={Users} valeur={inscrits.toLocaleString("fr-FR")} libelle="Candidats inscrits" evolution={inscritsMois ? `+${inscritsMois} ce mois` : undefined} />
        <Kpi icone={ShieldCheck} valeur={verifies.toLocaleString("fr-FR")} libelle="Profils vérifiés" evolution={verifiesMois ? `+${verifiesMois} ce mois` : undefined} />
        <Kpi icone={Building2} valeur={employeurs} libelle="Employeurs actifs" evolution={employeursMois ? `+${employeursMois} ce mois` : undefined} />
        <Kpi icone={FileText} valeur={enCours} libelle="Demandes en cours" />
        <Kpi icone={CheckCircle2} valeur={`${taux} %`} libelle="Taux de placement" ton="succes" />
        <Kpi icone={Coins} valeur={formatFCFA(commissions._sum.montant ?? 0)} libelle="Commissions du mois" ton="accent" />
      </div>

      <section className="carte p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-xl"><Network className="size-5 text-primaire" aria-hidden />Pipeline de placement</h2>
          <Link href="/admin/placements" className="lien inline-flex items-center gap-1 text-sm">Kanban détaillé <ArrowRight className="size-4" aria-hidden /></Link>
        </div>
        <Kanban colonnes={COLONNES_APERCU} cartes={cartes} max={3} />
      </section>

      <section className="carte p-4 sm:p-5">
        <h2 className="mb-3 text-xl">À traiter</h2>
        {aTraiter.length ? (
          <ul className="divide-y divide-bordure">
            {aTraiter.map((t) => (
              <li key={t.href + t.titre}>
                <Link href={t.href} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3 hover:bg-fond sm:px-2">
                  <span className={cx("rounded-md px-2 py-0.5 text-xs font-semibold", t.urgent ? "bg-erreur text-white" : "bg-primaire-50 text-primaire")}>{t.type}</span>
                  <span className="font-medium">{t.titre}</span>
                  <span className="ml-auto text-sm text-texte-doux">{depuis(t.quand)}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-4 text-texte-doux">Rien en attente pour le moment.</p>
        )}
      </section>
    </div>
  );
}
