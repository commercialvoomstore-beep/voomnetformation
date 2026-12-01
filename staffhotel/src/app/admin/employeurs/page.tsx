import type { Metadata } from "next";
import Link from "next/link";
import { Building2, Mail, MapPin, Phone } from "lucide-react";
import type { StatutValidation } from "@prisma/client";
import { exigerRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DEMANDES_EN_COURS } from "@/lib/pipeline";
import { STATUT_VALIDATION, TYPE_ETABLISSEMENT } from "@/lib/labels";
import { depuis, formatDate, formatTelephone } from "@/lib/format";
import { Badge, Vide, cx } from "@/components/ui";
import { FormulaireAction } from "@/components/admin/FormulaireAction";
import { refuserEmployeur, validerEmployeur } from "../actions/gestion";

export const metadata: Metadata = { title: "Employeurs" };

export default async function Employeurs({ searchParams }: { searchParams: Promise<{ statut?: string }> }) {
  const u = await exigerRole("ADMIN", "CONSEILLER");
  const estAdmin = u.role === "ADMIN";
  const sp = await searchParams;
  const statut = sp.statut && sp.statut in STATUT_VALIDATION ? (sp.statut as StatutValidation) : undefined;

  const [employeurs, compte] = await Promise.all([
    prisma.employeur.findMany({
      where: statut ? { statutValidation: statut } : {},
      orderBy: [{ createdAt: "desc" }],
      include: {
        quartier: true,
        ville: true,
        user: { select: { email: true, createdAt: true } },
        _count: { select: { demandes: { where: { statut: { in: DEMANDES_EN_COURS } } } } },
      },
    }),
    prisma.employeur.groupBy({ by: ["statutValidation"], _count: true }),
  ]);
  const nb = Object.fromEntries(compte.map((c) => [c.statutValidation, c._count]));
  // Comptes en attente en tête de liste
  employeurs.sort((a, b) => Number(b.statutValidation === "EN_ATTENTE") - Number(a.statutValidation === "EN_ATTENTE"));

  return (
    <div className="space-y-5">
      <h1 className="text-3xl">Employeurs</h1>
      <nav className="flex flex-wrap gap-2" aria-label="Filtrer par statut">
        {[["", "Tous"], ["EN_ATTENTE", "À valider"], ["VALIDE", "Validés"], ["REFUSE", "Refusés"]].map(([v, l]) => {
          const actif = (statut ?? "") === v;
          return (
            <Link key={v} href={v ? `/admin/employeurs?statut=${v}` : "/admin/employeurs"} aria-current={actif ? "page" : undefined}
              className={cx("rounded-full border px-3 py-1.5 text-sm font-semibold", actif ? "border-primaire bg-primaire text-white" : "border-bordure bg-surface hover:border-primaire/50")}>
              {l} <span className={actif ? "text-white/80" : "text-texte-doux"}>{v ? nb[v] ?? 0 : Object.values(nb).reduce((a, b) => a + b, 0)}</span>
            </Link>
          );
        })}
      </nav>
      {!estAdmin && <p className="text-sm text-texte-doux">La validation des comptes employeurs est réservée aux administrateurs.</p>}

      {employeurs.length ? (
        <ul className="grid gap-4 xl:grid-cols-2">
          {employeurs.map((e) => {
            const s = STATUT_VALIDATION[e.statutValidation];
            return (
              <li key={e.userId} className={cx("carte p-5", e.statutValidation === "EN_ATTENTE" && "ring-2 ring-ambre/30")}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="text-lg">{e.nomEtablissement}</h2>
                    <p className="text-sm text-texte-doux">{TYPE_ETABLISSEMENT[e.type]} · inscrit {depuis(e.user.createdAt).toLowerCase()}</p>
                  </div>
                  <Badge ton={s.ton}>{s.label}</Badge>
                </div>
                <dl className="mt-3 grid gap-1.5 text-sm sm:grid-cols-2">
                  <dd className="flex items-center gap-1.5"><MapPin className="size-4 text-texte-doux" aria-hidden />{[e.adresse, e.quartier?.nom, e.ville?.nom].filter(Boolean).join(", ") || "—"}</dd>
                  <dd>Contact : <strong>{e.contactNom}</strong>{e.contactFonction ? ` (${e.contactFonction})` : ""}</dd>
                  <dd className="flex items-center gap-1.5"><Phone className="size-4 text-texte-doux" aria-hidden /><a href={`tel:${e.contactTelephone}`} className="hover:underline">{formatTelephone(e.contactTelephone)}</a></dd>
                  <dd className="flex items-center gap-1.5"><Mail className="size-4 text-texte-doux" aria-hidden />{e.contactEmail ?? e.user.email ?? "—"}</dd>
                  <dd>RCCM : {e.rccm ?? <span className="text-ambre">non renseigné</span>}</dd>
                  <dd>
                    {e.statutValidation === "VALIDE" ? (
                      <>Commission : {Number(e.tauxCommission ?? 0)} % · {e._count.demandes} demande{e._count.demandes > 1 ? "s" : ""} en cours</>
                    ) : e.motifRefus ? (
                      <span className="text-erreur">Motif : {e.motifRefus}</span>
                    ) : null}
                  </dd>
                  {e.valideAt && <dd className="text-texte-doux">Validé le {formatDate(e.valideAt)}</dd>}
                </dl>
                {e.description && <p className="mt-2 text-sm text-texte-doux">{e.description}</p>}

                {estAdmin && e.statutValidation !== "VALIDE" && (
                  <div className="mt-4 flex flex-col gap-3 border-t border-bordure pt-4 sm:flex-row sm:items-start">
                    <FormulaireAction
                      action={validerEmployeur.bind(null, e.userId)}
                      libelle="Valider le compte"
                      champs={[{ name: "tauxCommission", label: "Commission (% du salaire mensuel)", type: "number", defaut: e.type === "HOTEL" ? "50" : "40" }]}
                      className="sm:max-w-64"
                    />
                    {e.statutValidation === "EN_ATTENTE" && (
                      <FormulaireAction
                        action={refuserEmployeur.bind(null, e.userId)}
                        replie="Refuser…"
                        libelle="Confirmer le refus"
                        variante="danger"
                        champs={[{ name: "motif", label: "Motif (communiqué à l'employeur)", type: "textarea" }]}
                      />
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <Vide icone={Building2} titre="Aucun employeur dans cette catégorie" />
      )}
    </div>
  );
}
