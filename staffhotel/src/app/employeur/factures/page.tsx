import type { Metadata } from "next";
import { ReceiptText } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { employeurCourant } from "@/lib/permissions";
import { MOYEN_PAIEMENT, STATUT_FACTURE } from "@/lib/labels";
import { formatDate, formatFCFA } from "@/lib/format";
import { SITE } from "@/lib/config";
import { Badge, CarteStat, Vide } from "@/components/ui";

export const metadata: Metadata = { title: "Factures" };

export default async function Factures() {
  const { employeur: e } = await employeurCourant();
  const factures = await prisma.facture.findMany({
    where: { placement: { proposition: { demande: { employeurId: e.userId } } } },
    orderBy: { dateEmission: "desc" },
    include: {
      placement: {
        select: {
          dateDebut: true,
          proposition: { select: { candidat: { select: { prenom: true, nom: true } }, demande: { select: { intitule: true, reference: true } } } },
        },
      },
    },
  });
  const aPayer = factures.filter((f) => f.statut === "A_PAYER").reduce((s, f) => s + f.montant + f.tva, 0);
  const paye = factures.filter((f) => f.statut === "PAYEE").reduce((s, f) => s + f.montant + f.tva, 0);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl">Factures</h1>
        <p className="mt-1 text-texte-doux">Commissions de placement, facturées uniquement au placement confirmé.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <CarteStat icone={ReceiptText} valeur={formatFCFA(aPayer)} libelle="Reste à payer" ton="accent" />
        <CarteStat icone={ReceiptText} valeur={formatFCFA(paye)} libelle="Déjà réglé" ton="succes" />
      </div>

      {factures.length ? (
        <div className="carte overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-creme text-left">
              <tr>
                <th className="px-4 py-3 font-semibold">N°</th>
                <th className="px-4 py-3 font-semibold">Placement</th>
                <th className="px-4 py-3 font-semibold">Émise le</th>
                <th className="px-4 py-3 font-semibold">Échéance</th>
                <th className="px-4 py-3 text-right font-semibold">Montant</th>
                <th className="px-4 py-3 font-semibold">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-bordure">
              {factures.map((f) => {
                const s = STATUT_FACTURE[f.statut];
                const c = f.placement.proposition.candidat;
                return (
                  <tr key={f.id}>
                    <td className="px-4 py-3 font-medium">{f.numero}</td>
                    <td className="px-4 py-3">
                      {f.placement.proposition.demande.intitule}
                      <span className="block text-xs text-texte-doux">{c.prenom} {c.nom} · début {formatDate(f.placement.dateDebut)}</span>
                    </td>
                    <td className="px-4 py-3">{formatDate(f.dateEmission)}</td>
                    <td className="px-4 py-3">{f.dateEcheance ? formatDate(f.dateEcheance) : "—"}</td>
                    <td className="px-4 py-3 text-right font-semibold">{formatFCFA(f.montant + f.tva)}</td>
                    <td className="px-4 py-3">
                      <Badge ton={s.ton}>{s.label}</Badge>
                      {f.moyenPaiement && <span className="block text-xs text-texte-doux">{MOYEN_PAIEMENT[f.moyenPaiement]}</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <Vide icone={ReceiptText} titre="Aucune facture" texte="Une facture est émise lorsqu'un placement est confirmé." />
      )}

      <div className="carte p-5 text-sm">
        <p className="font-semibold">Comment régler ?</p>
        <p className="mt-1 text-texte-doux">
          Par Wave, Orange Money, MTN MoMo, Moov Money ou virement. Indiquez le numéro de facture en référence. Votre conseiller
          enregistre le paiement à réception. Une question : {SITE.telephone} ou {SITE.email}.
        </p>
      </div>
    </div>
  );
}
