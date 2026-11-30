import { exigerRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { EspaceProvisoire } from "@/components/layout/EspaceProvisoire";

export default async function TableauDeBordCandidat() {
  const u = await exigerRole("CANDIDAT");
  const c = await prisma.candidat.findUnique({ where: { userId: u.id } });
  return <EspaceProvisoire titre="Espace candidat" etape="étape 3" qui={`${c?.prenom} ${c?.nom}`} />;
}
