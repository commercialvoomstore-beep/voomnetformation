import { exigerRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { EspaceProvisoire } from "@/components/layout/EspaceProvisoire";

export default async function TableauDeBordAdmin() {
  const u = await exigerRole("ADMIN", "CONSEILLER");
  const c = await prisma.conseiller.findUnique({ where: { userId: u.id } });
  return <EspaceProvisoire titre="Back-office agence" etape="étape 5" qui={`${c?.prenom} ${c?.nom} (${u.role.toLowerCase()})`} />;
}
