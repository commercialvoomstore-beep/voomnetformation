import type { Metadata } from "next";
import Link from "next/link";
import { Coins, ReceiptText, Wallet } from "lucide-react";
import type { StatutFacture } from "@prisma/client";
import { exigerRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { MOYEN_PAIEMENT, STATUT_FACTURE } from "@/lib/labels";
import { formatDate, formatFCFA } from "@/lib/format";
import { Badge, CarteStat, Vide, cx } from "@/components/ui";
import { BoutonEnvoi } from "@/components/candidat/BoutonPostuler";
import { FormulaireAction } from "@/components/admin/FormulaireAction";
import { annulerFacture, marquerPayee } from "../actions/gestion";

export const metadata: Metadata = { title: "Facturation" };

export default async function Facturation({ searchParams }: { searchParams: Promise<{ statut?: string }> }) {
  await exigerRole("ADMIN");
  const sp = await searchParams;
  const statut = sp.statut && sp.statut in STATUT_FACTURE ? (sp.statut as StatutFacture) : undefined;
  const debutMois = new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), 1));

  const [factures, aPayer, encaisseMois, enRetard] = await Promise.all([
    prisma.facture.findMany({
      where: statut ? { statut } : {},
      orderBy: { dateEmission: "desc" },
      include: {
        placement: {
          select: {
            proposition: { select: { candidat: { select: { prenom: true, nom: true } }, demande: { select: { id: true, intitule: true, employeur: { select: { nomEtablissement: true } } } } } },
          },
        },
      },
    }),
    prisma.facture.aggregate({ where: { statut: "A_PAYER" }, _sum: { montant: true, tva: true } }),
    prisma.facture.aggregate({ where: { statut: "PAYEE", payeeAt: { gte: debutMois } }, _sum: { montant: true, tva: true } }),
    prisma.facture.count({ where: { statut: "A_PAYER", dateEcheance: { lt: new Date() } } }),
  ]);
  const total = (a: { _sum: { montant: number | null; tva: number | null } }) => (a._sum.montant ?? 0) + (a._sum.tva ?? 0);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl">Facturation</h1>
        <p className="mt-1 text-texte-doux">V1 : pas de paiement en ligne. Enregistrez ici les paiements reçus (Wave, mobile money, virement…).</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <CarteStat icone={Wallet} valeur={formatFCFA(total(aPayer))} libelle="Reste à encaisser" ton="accent" />
        <CarteStat icone={Coins} valeur={formatFCFA(total(encaisseMois))} libelle="Encaissé ce mois" ton="succes" />
        <CarteStat icone={ReceiptText} valeur={enRetard} libelle="Factures en retard" />
      </div>

      <nav className="flex flex-wrap gap-2" aria-label="Filtrer les factures">
        {[["", "Toutes"], ["A_PAYER", "À payer"], ["PAYEE", "Payées"], ["ANNULEE", "Annulées"]].map(([v, l]) => {
          const actif = (statut ?? "") === v;
          return (
            <Link key={v} href={v ? `/admin/facturation?statut=${v}` : "/admin/facturation"} aria-current={actif ? "page" : undefined}
              className={cx("rounded-full border px-3 py-1.5 text-sm font-semibold", actif ? "border-primaire bg-primaire text-white" : "border-bordure bg-surface")}>{l}</Link>
          );
        })}
      </nav>

      {factures.length ? (
        <ul className="space-y-3">
          {factures.map((f) => {
            const s = STATUT_FACTURE[f.statut];
            const pr = f.placement.proposition;
            const retard = f.statut === "A_PAYER" && f.dateEcheance && f.dateEcheance < new Date();
            return (
              <li key={f.id} className="carte p-4 sm:p-5">
                <div className="flex flex-wrap items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{f.numero} · {pr.demande.employeur.nomEtablissement}</p>
                    <p className="text-sm text-texte-doux">
                      <Link href={`/admin/demandes/${pr.demande.id}`} className="lien">{pr.demande.intitule}</Link> · {pr.candidat.prenom} {pr.candidat.nom} · émise le {formatDate(f.dateEmission)}
                      {f.dateEcheance && ` · échéance ${formatDate(f.dateEcheance)}`}
                    </p>
                    {f.statut === "PAYEE" && (
                      <p className="text-sm text-succes">Payée le {f.payeeAt ? formatDate(f.payeeAt) : "—"}{f.moyenPaiement ? ` par ${MOYEN_PAIEMENT[f.moyenPaiement]}` : ""}{f.referencePaiement ? ` (réf. ${f.referencePaiement})` : ""}</p>
                    )}
                  </div>
                  <p className="text-lg font-bold">{formatFCFA(f.montant + f.tva)}</p>
                  <Badge ton={retard ? "erreur" : s.ton}>{retard ? "En retard" : s.label}</Badge>
                </div>
                {f.statut === "A_PAYER" && (
                  <div className="mt-3 flex flex-wrap items-start gap-2">
                    <FormulaireAction
                      action={marquerPayee.bind(null, f.id)}
                      replie="Enregistrer le paiement…"
                      libelle="Marquer payée"
                      colonnes={2}
                      champs={[
                        { name: "moyenPaiement", label: "Moyen de paiement", type: "select", options: [{ value: "", label: "Choisir…" }, ...Object.entries(MOYEN_PAIEMENT).map(([value, label]) => ({ value, label }))] },
                        { name: "referencePaiement", label: "Référence de transaction", optionnel: true },
                      ]}
                    />
                    <form action={annulerFacture.bind(null, f.id)}>
                      <BoutonEnvoi variante="fantome" className="h-9 px-3 text-sm text-erreur" enCours="…">Annuler la facture</BoutonEnvoi>
                    </form>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <Vide icone={ReceiptText} titre="Aucune facture" />
      )}
    </div>
  );
}
