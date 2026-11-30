import type { Metadata } from "next";
import Link from "next/link";
import { SearchX } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { chercherOffres, compterOffresParMetier, lireFiltres } from "@/lib/offres";
import { CarteOffre } from "@/components/public/CarteOffre";
import { FiltresOffres } from "@/components/public/FiltresOffres";
import { Vide, cx } from "@/components/ui";

export const metadata: Metadata = { title: "Offres d'emploi en hôtellerie-restauration" };

export default async function PageOffres({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const filtres = lireFiltres(sp);
  const [offres, metiers, villes, comptes] = await Promise.all([
    chercherOffres(filtres),
    prisma.metier.findMany({ where: { actif: true }, orderBy: { ordre: "asc" } }),
    prisma.ville.findMany({ orderBy: { ordre: "asc" } }),
    compterOffresParMetier(),
  ]);
  const nb = new Map(comptes.map((c) => [c.metierId, c._count]));

  // Liens de tri qui conservent les filtres
  const lienTri = (tri: string) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) for (const x of [v].flat()) if (x && k !== "tri") p.append(k, x);
    p.set("tri", tri);
    return `/offres?${p}`;
  };

  return (
    <div className="conteneur py-8 sm:py-12">
      <h1 className="text-3xl">Offres d'emploi</h1>
      <p className="mt-1 text-texte-doux">Hôtels, restaurants, traiteurs et lounges partenaires, vérifiés par l'agence.</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[300px_1fr]">
        <aside>
          <FiltresOffres
            action="/offres"
            filtres={filtres}
            metiers={metiers.map((m) => ({ slug: m.slug, libelle: m.libelle, nb: nb.get(m.id) ?? 0 }))}
            villes={villes}
          />
        </aside>

        <section aria-live="polite">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-lg font-bold">
              {offres.length} offre{offres.length > 1 ? "s" : ""} trouvée{offres.length > 1 ? "s" : ""}
            </p>
            <div className="flex items-center gap-1 text-sm">
              <span className="text-texte-doux">Trier par :</span>
              {[["recentes", "Plus récentes"], ["salaire", "Salaire"]].map(([v, l]) => (
                <Link
                  key={v}
                  href={lienTri(v)}
                  className={cx("rounded-md px-2.5 py-1.5 font-medium", filtres.tri === v ? "bg-primaire text-white" : "hover:bg-surface")}
                >
                  {l}
                </Link>
              ))}
            </div>
          </div>
          {offres.length ? (
            <div className="grid gap-3">{offres.map((o) => <CarteOffre key={o.id} offre={o} />)}</div>
          ) : (
            <Vide
              icone={SearchX}
              titre="Aucune offre ne correspond à vos critères"
              texte="Élargissez votre recherche ou créez votre profil : nous vous préviendrons dès qu'une offre correspond."
              action={<Link href="/offres" className="lien">Réinitialiser les filtres</Link>}
            />
          )}
        </section>
      </div>
    </div>
  );
}
