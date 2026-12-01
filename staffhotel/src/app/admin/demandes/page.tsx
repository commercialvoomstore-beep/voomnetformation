import type { Metadata } from "next";
import Link from "next/link";
import { FileText, Zap } from "lucide-react";
import type { Prisma, StatutPipeline } from "@prisma/client";
import { exigerRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DEMANDES_EN_COURS, ORDRE_PIPELINE } from "@/lib/pipeline";
import { CONTRAT, STATUT_PIPELINE } from "@/lib/labels";
import { depuis } from "@/lib/format";
import { Badge, Bouton, Vide } from "@/components/ui";

export const metadata: Metadata = { title: "Demandes de personnel" };

export default async function Demandes({ searchParams }: { searchParams: Promise<{ statut?: string; miennes?: string; vue?: string }> }) {
  const u = await exigerRole("ADMIN", "CONSEILLER");
  const sp = await searchParams;
  const statut = ORDRE_PIPELINE.includes(sp.statut as StatutPipeline) ? (sp.statut as StatutPipeline) : undefined;
  const vue = sp.vue === "toutes" ? "toutes" : "en-cours";

  const where: Prisma.DemandePersonnelWhereInput = {
    ...(statut ? { statut } : vue === "en-cours" ? { statut: { in: DEMANDES_EN_COURS } } : {}),
    ...(sp.miennes === "1" ? { conseillerId: u.id } : {}),
  };
  const demandes = await prisma.demandePersonnel.findMany({
    where,
    orderBy: [{ urgence: "desc" }, { createdAt: "desc" }],
    include: {
      employeur: { select: { nomEtablissement: true } },
      conseiller: { select: { prenom: true } },
      _count: { select: { propositions: true, candidatures: { where: { statut: { in: ["ENVOYEE", "EN_ETUDE"] } } } } },
    },
  });

  return (
    <div className="space-y-5">
      <h1 className="text-3xl">Demandes de personnel</h1>
      <form className="carte flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
        <label htmlFor="statut" className="sr-only">Statut</label>
        <select id="statut" name="statut" defaultValue={statut ?? ""} className="champ sm:w-64">
          <option value="">Tous les statuts</option>
          {ORDRE_PIPELINE.map((s) => <option key={s} value={s}>{STATUT_PIPELINE[s].label}</option>)}
        </select>
        <select name="vue" defaultValue={vue} className="champ sm:w-48" aria-label="Période">
          <option value="en-cours">En cours uniquement</option>
          <option value="toutes">Toutes</option>
        </select>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="miennes" value="1" defaultChecked={sp.miennes === "1"} className="size-4 accent-primaire" /> Mes dossiers
        </label>
        <Bouton type="submit" variante="contour" taille="sm" className="sm:ml-auto">Filtrer</Bouton>
      </form>

      {demandes.length ? (
        <div className="carte overflow-x-auto">
          <table className="w-full min-w-[860px] text-sm">
            <thead className="bg-creme text-left">
              <tr>
                <th className="px-4 py-3 font-semibold">Demande</th>
                <th className="px-4 py-3 font-semibold">Établissement</th>
                <th className="px-4 py-3 font-semibold">Postes</th>
                <th className="px-4 py-3 font-semibold">Statut</th>
                <th className="px-4 py-3 font-semibold">Candidats</th>
                <th className="px-4 py-3 font-semibold">Conseiller</th>
                <th className="px-4 py-3 font-semibold">Créée</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-bordure">
              {demandes.map((d) => (
                <tr key={d.id} className="relative hover:bg-fond">
                  <td className="px-4 py-3">
                    <Link href={`/admin/demandes/${d.id}`} className="font-semibold after:absolute after:inset-0">
                      {d.urgence === "URGENTE" && <Zap className="mr-1 inline size-4 text-erreur" aria-label="Urgent" />}
                      {d.intitule}
                    </Link>
                    <span className="block text-texte-doux">{d.reference} · {CONTRAT[d.contrat]}{d.publiee ? " · publiée" : ""}</span>
                  </td>
                  <td className="px-4 py-3">{d.employeur.nomEtablissement}</td>
                  <td className="px-4 py-3">{d.nombrePostes}</td>
                  <td className="px-4 py-3"><Badge ton={STATUT_PIPELINE[d.statut].ton}>{STATUT_PIPELINE[d.statut].label}</Badge></td>
                  <td className="px-4 py-3">
                    {d._count.propositions}
                    {d._count.candidatures > 0 && <Badge ton="accent" className="ml-2">+{d._count.candidatures} candidature{d._count.candidatures > 1 ? "s" : ""}</Badge>}
                  </td>
                  <td className="px-4 py-3">{d.conseiller?.prenom ?? <span className="text-ambre">Non assignée</span>}</td>
                  <td className="px-4 py-3 text-texte-doux">{depuis(d.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Vide icone={FileText} titre="Aucune demande pour ces critères" />
      )}
    </div>
  );
}
