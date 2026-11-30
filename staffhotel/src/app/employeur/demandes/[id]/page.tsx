import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Briefcase, Calendar, Clock, MapPin, Users, Wallet, XCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { employeurCourant, propositionsPourEmployeur } from "@/lib/permissions";
import { CONTRAT, STATUT_PIPELINE, statutDemandeEmployeur } from "@/lib/labels";
import { formatDate, formatDateHeure, formatSalaire } from "@/lib/format";
import { Alerte, Badge, Vide } from "@/components/ui";
import { BoutonEnvoi } from "@/components/candidat/BoutonPostuler";
import { CarteCandidatPropose } from "@/components/employeur/CarteCandidatPropose";
import { annulerDemande } from "../../actions";

export const metadata: Metadata = { title: "Ma demande" };

export default async function DetailDemande({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ creee?: string }> }) {
  const { user, employeur: e, valide } = await employeurCourant();
  const { id } = await params;
  const { creee } = await searchParams;

  const d = await prisma.demandePersonnel.findFirst({
    where: { id, employeurId: e.userId },
    include: {
      metier: true,
      quartier: true,
      ville: true,
      historique: { orderBy: { createdAt: "asc" }, select: { id: true, nouveauStatut: true, createdAt: true, auteurId: true, commentaire: true } },
    },
  });
  if (!d) notFound();

  const propositions = valide ? await propositionsPourEmployeur(e.userId, { demandeId: id, inclureEcartes: true }) : [];
  const s = statutDemandeEmployeur(d.statut);
  const annulable = ["DEMANDE_RECUE", "VALIDEE", "RECHERCHE_EN_COURS"].includes(d.statut);

  return (
    <div className="space-y-6">
      <Link href="/employeur/demandes" className="inline-flex items-center gap-1 text-sm font-medium text-texte-doux hover:text-texte">
        <ArrowLeft className="size-4" aria-hidden /> Mes demandes
      </Link>
      {creee && (
        <Alerte ton="succes" titre="Demande envoyée">
          Votre conseiller la valide et vous propose des candidats vérifiés{d.urgence === "URGENTE" ? " sous 24 h" : " rapidement"}. Vous serez notifié(e) à chaque étape.
        </Alerte>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <section className="carte p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm text-texte-doux">{d.reference}</p>
              <h1 className="mt-0.5 text-2xl sm:text-3xl">{d.intitule}</h1>
            </div>
            <div className="flex gap-2">
              {d.urgence === "URGENTE" && <Badge ton="erreur">Urgent</Badge>}
              <Badge ton={s.ton} className="px-2.5 py-1 text-sm">{s.label}</Badge>
            </div>
          </div>
          <dl className="mt-6 grid gap-3 sm:grid-cols-2">
            {[
              { i: Briefcase, l: "Métier · contrat", v: `${d.metier.libelle} · ${CONTRAT[d.contrat]}${d.dureeContrat ? ` (${d.dureeContrat})` : ""}` },
              { i: Users, l: "Postes", v: String(d.nombrePostes) },
              { i: MapPin, l: "Lieu", v: [d.quartier?.nom, d.ville.nom].filter(Boolean).join(", ") },
              { i: Clock, l: "Horaires", v: d.horaires ?? "—" },
              { i: Wallet, l: "Salaire", v: formatSalaire(d.salaireMin, d.salaireMax) },
              { i: Calendar, l: "Début souhaité", v: d.dateDebutSouhaitee ? formatDate(d.dateDebutSouhaitee) : "Dès que possible" },
            ].map(({ i: I, l, v }) => (
              <div key={l} className="flex items-start gap-3 rounded-[10px] bg-fond p-3 ring-1 ring-bordure">
                <I className="mt-0.5 size-5 shrink-0 text-primaire" aria-hidden />
                <div><dt className="text-xs text-texte-doux">{l}</dt><dd className="font-medium">{v}</dd></div>
              </div>
            ))}
          </dl>
          {d.avantages.length > 0 && (
            <p className="mt-4 flex flex-wrap gap-1.5">{d.avantages.map((a) => <Badge key={a} ton="succes">{a}</Badge>)}</p>
          )}
          {(d.description || d.profilRecherche) && (
            <div className="mt-5 space-y-3 text-texte-doux">
              {d.description && <p><strong className="text-texte">Missions : </strong>{d.description}</p>}
              {d.profilRecherche && <p><strong className="text-texte">Profil : </strong>{d.profilRecherche}</p>}
            </div>
          )}
          {annulable && (
            <form action={annulerDemande.bind(null, d.id)} className="mt-6 border-t border-bordure pt-4">
              <BoutonEnvoi variante="fantome" className="px-0 text-erreur hover:bg-transparent hover:underline" enCours="Annulation…">
                <XCircle className="size-4" aria-hidden /> Annuler cette demande
              </BoutonEnvoi>
            </form>
          )}
        </section>

        <aside className="carte p-5">
          <h2 className="text-base">Suivi</h2>
          <ol className="mt-4 space-y-4 border-l-2 border-bordure pl-4">
            {d.historique.map((h) => (
              <li key={h.id} className="relative">
                <span className="absolute top-1.5 -left-[23px] size-3 rounded-full bg-primaire ring-4 ring-surface" aria-hidden />
                <p className="font-semibold">{STATUT_PIPELINE[h.nouveauStatut as keyof typeof STATUT_PIPELINE]?.label ?? h.nouveauStatut}</p>
                <p className="text-xs text-texte-doux">{formatDateHeure(h.createdAt)} · {h.auteurId === user.id ? "Vous" : "Agence"}</p>
                {/* Les commentaires de l'agence restent internes */}
                {h.auteurId === user.id && h.commentaire && <p className="text-sm text-texte-doux">{h.commentaire}</p>}
              </li>
            ))}
          </ol>
        </aside>
      </div>

      <section>
        <h2 className="mb-4 text-xl">Candidats proposés ({propositions.length})</h2>
        {propositions.length ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {propositions.map((p) => <CarteCandidatPropose key={p.id} p={p} lieuParDefaut={[e.nomEtablissement, e.quartier?.nom].filter(Boolean).join(", ")} />)}
          </div>
        ) : (
          <Vide icone={Users} titre="Présélection en cours" texte="Votre conseiller recherche des profils vérifiés. Ils apparaîtront ici." />
        )}
      </section>
    </div>
  );
}
