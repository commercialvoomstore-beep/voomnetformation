import { exigerRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { EspaceProvisoire } from "@/components/layout/EspaceProvisoire";

export default async function TableauDeBordEmployeur() {
  const u = await exigerRole("EMPLOYEUR");
  const e = await prisma.employeur.findUnique({ where: { userId: u.id } });
  return <EspaceProvisoire titre="Espace employeur" etape="étape 4" qui={e?.nomEtablissement ?? ""} />;
}
