import type { Metadata } from "next";
import Link from "next/link";
import { Search, Users } from "lucide-react";
import type { Prisma, StatutVerification } from "@prisma/client";
import { exigerRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NIVEAU, STATUT_VERIFICATION } from "@/lib/labels";
import { formatDate, normaliserTelephone } from "@/lib/format";
import { Avatar, Badge, Bouton, Vide, cx } from "@/components/ui";

export const metadata: Metadata = { title: "Candidats" };
const PAR_PAGE = 25;

export default async function Candidats({ searchParams }: { searchParams: Promise<{ q?: string; statut?: string; metier?: string; page?: string }> }) {
  await exigerRole("ADMIN", "CONSEILLER");
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const statut = sp.statut && sp.statut in STATUT_VERIFICATION ? (sp.statut as StatutVerification) : undefined;
  const q = sp.q?.trim();

  const where: Prisma.CandidatWhereInput = {
    ...(statut ? { statutVerification: statut } : {}),
    ...(sp.metier ? { metiers: { some: { slug: sp.metier } } } : {}),
    ...(q
      ? {
          OR: [
            { prenom: { contains: q, mode: "insensitive" } },
            { nom: { contains: q, mode: "insensitive" } },
            { telephoneContact: { contains: normaliserTelephone(q).replace(/\s/g, "") } },
            { user: { email: { contains: q, mode: "insensitive" } } },
          ],
        }
      : {}),
  };

  const [candidats, total, metiers, compte] = await Promise.all([
    prisma.candidat.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAR_PAGE,
      take: PAR_PAGE,
      include: { metiers: { select: { libelle: true } }, quartier: { select: { nom: true } } },
    }),
    prisma.candidat.count({ where }),
    prisma.metier.findMany({ orderBy: { ordre: "asc" } }),
    prisma.candidat.groupBy({ by: ["statutVerification"], _count: true }),
  ]);
  const nb = Object.fromEntries(compte.map((c) => [c.statutVerification, c._count]));
  const pages = Math.ceil(total / PAR_PAGE);
  const lien = (p: Record<string, string | undefined>) => {
    const s = new URLSearchParams(Object.entries({ q, statut, metier: sp.metier, ...p }).filter(([, v]) => v) as [string, string][]);
    return `/admin/candidats?${s}`;
  };

  return (
    <div className="space-y-5">
      <h1 className="text-3xl">Candidats</h1>

      <nav className="flex flex-wrap gap-2" aria-label="Filtrer par vérification">
        {[["", "Tous"], ["EN_COURS", "À vérifier"], ["VERIFIE", "Vérifiés"], ["NON_VERIFIE", "Non vérifiés"], ["REFUSE", "Refusés"]].map(([v, l]) => {
          const actif = (statut ?? "") === v;
          const n = v ? nb[v] ?? 0 : Object.values(nb).reduce((a, b) => a + b, 0);
          return (
            <Link key={v} href={lien({ statut: v || undefined, page: undefined })} aria-current={actif ? "page" : undefined}
              className={cx("rounded-full border px-3 py-1.5 text-sm font-semibold", actif ? "border-primaire bg-primaire text-white" : "border-bordure bg-surface hover:border-primaire/50")}>
              {l} <span className={actif ? "text-white/80" : "text-texte-doux"}>{n}</span>
            </Link>
          );
        })}
      </nav>

      <form className="carte flex flex-col gap-3 p-3 sm:flex-row" role="search">
        {statut && <input type="hidden" name="statut" value={statut} />}
        <label className="sr-only" htmlFor="q">Rechercher</label>
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-texte-doux" aria-hidden />
          <input id="q" name="q" defaultValue={q} placeholder="Nom, téléphone ou e-mail" className="champ pl-9" />
        </div>
        <label className="sr-only" htmlFor="metier">Métier</label>
        <select id="metier" name="metier" defaultValue={sp.metier ?? ""} className="champ sm:w-60">
          <option value="">Tous les métiers</option>
          {metiers.map((m) => <option key={m.id} value={m.slug}>{m.libelle}</option>)}
        </select>
        <Bouton type="submit" variante="contour">Rechercher</Bouton>
      </form>

      {candidats.length ? (
        <div className="carte overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="bg-creme text-left">
              <tr>
                <th className="px-4 py-3 font-semibold">Candidat</th>
                <th className="px-4 py-3 font-semibold">Métiers</th>
                <th className="px-4 py-3 font-semibold">Expérience</th>
                <th className="px-4 py-3 font-semibold">Profil</th>
                <th className="px-4 py-3 font-semibold">Vérification</th>
                <th className="px-4 py-3 font-semibold">Inscrit le</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-bordure">
              {candidats.map((c) => {
                const v = STATUT_VERIFICATION[c.statutVerification];
                return (
                  <tr key={c.userId} className="relative hover:bg-fond">
                    <td className="px-4 py-3">
                      <Link href={`/admin/candidats/${c.userId}`} className="flex items-center gap-3 after:absolute after:inset-0">
                        <Avatar prenom={c.prenom} nom={c.nom} taille="sm" />
                        <span>
                          <span className="block font-semibold">{c.prenom} {c.nom}</span>
                          <span className="text-texte-doux">{c.quartier?.nom ?? "—"}</span>
                        </span>
                      </Link>
                    </td>
                    <td className="px-4 py-3">{c.metiers.map((m) => m.libelle).join(", ") || "—"}</td>
                    <td className="px-4 py-3">{c.niveau ? NIVEAU[c.niveau] : "—"}</td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-2">
                        <span className="h-1.5 w-16 overflow-hidden rounded-full bg-fond ring-1 ring-bordure"><span className="block h-full bg-primaire" style={{ width: `${c.tauxCompletion}%` }} /></span>
                        {c.tauxCompletion} %
                      </span>
                    </td>
                    <td className="px-4 py-3"><Badge ton={v.ton}>{v.label}</Badge></td>
                    <td className="px-4 py-3 text-texte-doux">{formatDate(c.createdAt)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <Vide icone={Users} titre="Aucun candidat ne correspond" />
      )}

      {pages > 1 && (
        <nav className="flex items-center justify-center gap-2 text-sm" aria-label="Pagination">
          {page > 1 && <Link className="lien" href={lien({ page: String(page - 1) })}>← Précédente</Link>}
          <span className="text-texte-doux">Page {page} / {pages}</span>
          {page < pages && <Link className="lien" href={lien({ page: String(page + 1) })}>Suivante →</Link>}
        </nav>
      )}
    </div>
  );
}
