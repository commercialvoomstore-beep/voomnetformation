import { Briefcase, FileText, UserRound } from "lucide-react";
import { exigerRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { EnTeteEspace } from "@/components/layout/EnTeteEspace";
import { FermerMenus } from "@/components/layout/FermerMenus";
import { PiedDePageSimple } from "@/components/layout/PiedDePage";

const NAV = [
  { href: "/candidat/tableau-de-bord", label: "Offres", icone: Briefcase },
  { href: "/candidat/profil", label: "Mon profil", icone: UserRound },
  { href: "/candidat/candidatures", label: "Mes candidatures", icone: FileText },
];

export default async function LayoutCandidat({ children }: { children: React.ReactNode }) {
  const u = await exigerRole("CANDIDAT");
  const c = await prisma.candidat.findUniqueOrThrow({ where: { userId: u.id }, select: { prenom: true, nom: true } });
  return (
    <div className="flex min-h-dvh flex-col">
      <FermerMenus />
      <EnTeteEspace
        userId={u.id}
        accueil="/candidat/tableau-de-bord"
        nav={NAV}
        nom={`${c.prenom} ${c.nom}`}
        sousTitre="Candidat(e)"
        prenom={c.prenom}
        nomFamille={c.nom}
      />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">{children}</main>
      <PiedDePageSimple />
    </div>
  );
}
