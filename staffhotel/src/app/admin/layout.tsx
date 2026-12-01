import {
  BadgeCheck,
  Building2,
  FileText,
  KanbanSquare,
  LayoutDashboard,
  Menu,
  ReceiptText,
  ScrollText,
  UserCog,
  Users,
} from "lucide-react";
import { exigerRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Logo } from "@/components/layout/Logo";
import { FermerMenus } from "@/components/layout/FermerMenus";
import { BoutonWhatsApp } from "@/components/layout/WhatsApp";
import { Deconnexion } from "@/components/auth/Deconnexion";
import { LienSidebar } from "@/components/admin/LienSidebar";
import { EnTeteEspace } from "@/components/layout/EnTeteEspace";

export default async function LayoutAdmin({ children }: { children: React.ReactNode }) {
  const u = await exigerRole("ADMIN", "CONSEILLER");
  const estAdmin = u.role === "ADMIN";
  const [moi, aVerifier, aValider, recues] = await Promise.all([
    prisma.conseiller.findUnique({ where: { userId: u.id } }),
    prisma.candidat.count({ where: { statutVerification: "EN_COURS" } }),
    prisma.employeur.count({ where: { statutValidation: "EN_ATTENTE" } }),
    prisma.demandePersonnel.count({ where: { statut: "DEMANDE_RECUE" } }),
  ]);

  const liens = [
    { href: "/admin/tableau-de-bord", label: "Tableau de bord", icone: LayoutDashboard },
    { href: "/admin/candidats", label: "Candidats", icone: Users, compteur: aVerifier },
    {
      href: "/admin/employeurs",
      label: "Employeurs",
      icone: Building2,
      compteur: estAdmin ? aValider : 0,
    },
    { href: "/admin/demandes", label: "Demandes de personnel", icone: FileText, compteur: recues },
    { href: "/admin/placements", label: "Placements", icone: KanbanSquare },
    ...(estAdmin
      ? [
          { href: "/admin/facturation", label: "Facturation", icone: ReceiptText },
          { href: "/admin/utilisateurs", label: "Utilisateurs et rôles", icone: UserCog },
          { href: "/admin/journal", label: "Journal d'activité", icone: ScrollText },
        ]
      : []),
  ];
  const nom = moi ? `${moi.prenom} ${moi.nom}` : "Agence";
  const role = estAdmin ? "Administrateur" : "Conseiller";

  const navigation = (
    <nav className="flex flex-col gap-1" aria-label="Back-office">
      {liens.map((l) => (
        <LienSidebar key={l.href} href={l.href} compteur={l.compteur}>
          <l.icone className="size-5 shrink-0" aria-hidden />
          {l.label}
        </LienSidebar>
      ))}
    </nav>
  );

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[264px_1fr]">
      <FermerMenus />
      {/* Barre latérale (ordinateur) */}
      <div className="hidden bg-primaire lg:block">
        <aside className="sticky top-0 flex h-dvh flex-col gap-6 overflow-y-auto px-4 py-6 text-white">
          <div className="px-2">
            <Logo clair sansSlogan href="/admin/tableau-de-bord" />
          </div>
          <div className="border-t border-white/10 pt-5">
            <p className="mb-3 px-3 text-sm font-semibold text-white/70">Espace agence</p>
            {navigation}
          </div>
          <div className="mt-auto space-y-3">
            <div className="flex items-center gap-3 rounded-[12px] bg-white/5 p-3">
              <span className="flex size-9 items-center justify-center rounded-full bg-accent font-bold">
                {moi?.prenom[0]}
                {moi?.nom[0]}
              </span>
              <div className="min-w-0 flex-1 text-sm leading-tight">
                <p className="truncate font-semibold">{nom}</p>
                <p className="flex items-center gap-1 text-white/70">
                  <BadgeCheck className="size-3.5" aria-hidden />
                  {role}
                </p>
              </div>
            </div>
            <Deconnexion className="w-full rounded-md px-3 py-2 text-white/80 hover:bg-white/10 hover:text-white" />
            <BoutonWhatsApp
              libelle="Besoin d'aide ?"
              className="w-full justify-center border border-white/15 bg-white/5"
            />
          </div>
        </aside>
      </div>

      <div className="flex min-w-0 flex-col">
        {/* Barre du haut (mobile et tablette) */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 bg-primaire px-4 text-white lg:hidden">
          <Logo clair href="/admin/tableau-de-bord" compact />
          <details className="relative">
            <summary className="flex size-10 cursor-pointer list-none items-center justify-center rounded-md border border-white/20 [&::-webkit-details-marker]:hidden">
              <Menu className="size-5" aria-hidden />
              <span className="sr-only">Menu</span>
            </summary>
            <div className="absolute right-0 mt-2 w-72 rounded-[12px] bg-primaire p-3 shadow-xl ring-1 ring-white/10">
              {navigation}
              <Deconnexion className="mt-2 w-full rounded-md px-3 py-2 text-white/80 hover:bg-white/10" />
            </div>
          </details>
        </header>

        {/* Notifications et compte (ordinateur) */}
        <div className="hidden lg:block">
          <EnTeteEspace
            userId={u.id}
            accueil="/admin/tableau-de-bord"
            nav={[]}
            nom={nom}
            sousTitre={role}
            prenom={moi?.prenom}
            nomFamille={moi?.nom}
            sansLogo
          />
        </div>

        <main className="w-full min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
