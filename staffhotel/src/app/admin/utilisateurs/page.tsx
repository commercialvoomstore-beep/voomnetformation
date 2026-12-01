import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import type { Prisma, Role } from "@prisma/client";
import { exigerRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { depuis, formatTelephone } from "@/lib/format";
import { Badge, Bouton, cx } from "@/components/ui";
import { BoutonEnvoi } from "@/components/candidat/BoutonPostuler";
import { FormulaireAction } from "@/components/admin/FormulaireAction";
import { basculerSuspension, creerMembre } from "../actions/gestion";

export const metadata: Metadata = { title: "Utilisateurs et rôles" };

const ROLES: Record<Role, { label: string; ton: "primaire" | "accent" | "info" | "neutre" }> = {
  ADMIN: { label: "Administrateur", ton: "primaire" },
  CONSEILLER: { label: "Conseiller", ton: "accent" },
  EMPLOYEUR: { label: "Employeur", ton: "info" },
  CANDIDAT: { label: "Candidat", ton: "neutre" },
};

export default async function Utilisateurs({ searchParams }: { searchParams: Promise<{ role?: string; q?: string }> }) {
  const moi = await exigerRole("ADMIN");
  const sp = await searchParams;
  const role = sp.role && sp.role in ROLES ? (sp.role as Role) : undefined;
  const q = sp.q?.trim();
  const where: Prisma.UserWhereInput = {
    ...(role ? { role } : {}),
    ...(q
      ? {
          OR: [
            { email: { contains: q, mode: "insensitive" } },
            { telephone: { contains: q.replace(/\s/g, "") } },
            { candidat: { OR: [{ nom: { contains: q, mode: "insensitive" } }, { prenom: { contains: q, mode: "insensitive" } }] } },
            { employeur: { nomEtablissement: { contains: q, mode: "insensitive" } } },
            { conseiller: { OR: [{ nom: { contains: q, mode: "insensitive" } }, { prenom: { contains: q, mode: "insensitive" } }] } },
          ],
        }
      : {}),
  };
  const [users, compte] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: [{ role: "asc" }, { createdAt: "desc" }],
      take: 100,
      include: { candidat: { select: { prenom: true, nom: true } }, employeur: { select: { nomEtablissement: true } }, conseiller: { select: { prenom: true, nom: true } } },
    }),
    prisma.user.groupBy({ by: ["role"], _count: true }),
  ]);
  const nb = Object.fromEntries(compte.map((c) => [c.role, c._count]));
  const nomDe = (u: (typeof users)[number]) =>
    u.conseiller ? `${u.conseiller.prenom} ${u.conseiller.nom}` : u.candidat ? `${u.candidat.prenom} ${u.candidat.nom}` : u.employeur?.nomEtablissement ?? "—";
  const lienFiche = (u: (typeof users)[number]) => (u.role === "CANDIDAT" ? `/admin/candidats/${u.id}` : u.role === "EMPLOYEUR" ? "/admin/employeurs" : null);

  return (
    <div className="space-y-5">
      <h1 className="text-3xl">Utilisateurs et rôles</h1>

      <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <nav className="flex flex-wrap gap-2" aria-label="Filtrer par rôle">
            {([["", "Tous"], ["ADMIN", "Administrateurs"], ["CONSEILLER", "Conseillers"], ["EMPLOYEUR", "Employeurs"], ["CANDIDAT", "Candidats"]] as const).map(([v, l]) => {
              const actif = (role ?? "") === v;
              return (
                <Link key={v} href={v ? `/admin/utilisateurs?role=${v}` : "/admin/utilisateurs"} aria-current={actif ? "page" : undefined}
                  className={cx("rounded-full border px-3 py-1.5 text-sm font-semibold", actif ? "border-primaire bg-primaire text-white" : "border-bordure bg-surface")}>
                  {l} <span className={actif ? "text-white/80" : "text-texte-doux"}>{v ? nb[v] ?? 0 : Object.values(nb).reduce((a, b) => a + b, 0)}</span>
                </Link>
              );
            })}
          </nav>
          <form className="carte flex gap-2 p-3" role="search">
            {role && <input type="hidden" name="role" value={role} />}
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-texte-doux" aria-hidden />
              <input name="q" defaultValue={q} placeholder="Nom, e-mail ou téléphone" className="champ pl-9" aria-label="Rechercher un utilisateur" />
            </div>
            <Bouton type="submit" variante="contour">Rechercher</Bouton>
          </form>

          <div className="carte overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="bg-creme text-left">
                <tr>
                  <th className="px-4 py-3 font-semibold">Utilisateur</th>
                  <th className="px-4 py-3 font-semibold">Rôle</th>
                  <th className="px-4 py-3 font-semibold">Contact</th>
                  <th className="px-4 py-3 font-semibold">Dernière connexion</th>
                  <th className="px-4 py-3 font-semibold">Statut</th>
                  <th className="px-4 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bordure">
                {users.map((u) => {
                  const fiche = lienFiche(u);
                  return (
                    <tr key={u.id}>
                      <td className="px-4 py-3 font-medium">{fiche ? <Link href={fiche} className="hover:underline">{nomDe(u)}</Link> : nomDe(u)}{u.id === moi.id && <span className="text-texte-doux"> (vous)</span>}</td>
                      <td className="px-4 py-3"><Badge ton={ROLES[u.role].ton}>{ROLES[u.role].label}</Badge></td>
                      <td className="px-4 py-3">{u.email ?? "—"}<span className="block text-texte-doux">{formatTelephone(u.telephone)}</span></td>
                      <td className="px-4 py-3 text-texte-doux">{u.derniereConnexion ? depuis(u.derniereConnexion) : "Jamais"}</td>
                      <td className="px-4 py-3">
                        <Badge ton={u.statut === "ACTIF" ? "succes" : u.statut === "SUSPENDU" ? "erreur" : "ambre"}>
                          {u.statut === "ACTIF" ? "Actif" : u.statut === "SUSPENDU" ? "Suspendu" : "Non vérifié"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {u.id !== moi.id && u.statut !== "EN_ATTENTE" && (
                          <form action={basculerSuspension.bind(null, u.id)}>
                            <BoutonEnvoi variante={u.statut === "SUSPENDU" ? "contour" : "fantome"} className={cx("h-8 px-3 text-sm", u.statut !== "SUSPENDU" && "text-erreur")} enCours="…">
                              {u.statut === "SUSPENDU" ? "Réactiver" : "Suspendre"}
                            </BoutonEnvoi>
                          </form>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {users.length === 100 && <p className="text-sm text-texte-doux">100 premiers résultats affichés : affinez la recherche.</p>}
        </div>

        <aside className="carte h-fit p-5">
          <h2 className="text-base">Ajouter un membre de l&apos;agence</h2>
          <p className="mt-1 mb-4 text-sm text-texte-doux">Communiquez-lui le mot de passe provisoire de vive voix.</p>
          <FormulaireAction
            action={creerMembre}
            libelle="Créer le compte"
            colonnes={2}
            champs={[
              { name: "prenom", label: "Prénom" },
              { name: "nom", label: "Nom" },
              { name: "email", label: "E-mail", type: "email", pleineLargeur: true },
              { name: "telephone", label: "Téléphone", type: "tel", pleineLargeur: true },
              { name: "role", label: "Rôle", type: "radio", defaut: "CONSEILLER", pleineLargeur: true, options: [{ value: "CONSEILLER", label: "Conseiller" }, { value: "ADMIN", label: "Administrateur" }] },
              { name: "motDePasse", label: "Mot de passe provisoire", type: "password", pleineLargeur: true, aide: "8 caractères minimum, dont un chiffre." },
            ]}
          />
        </aside>
      </div>
    </div>
  );
}
