import { redirect } from "next/navigation";
import { ACCUEIL_PAR_ROLE, utilisateurCourant } from "@/lib/auth";

// Après connexion : redirige vers `suite` (si elle appartient à l'espace du rôle) ou vers l'accueil du rôle.
export default async function SuiteConnexion({ searchParams }: { searchParams: Promise<{ suite?: string }> }) {
  const u = await utilisateurCourant();
  if (!u) redirect("/connexion");
  const { suite } = await searchParams;
  const accueil = ACCUEIL_PAR_ROLE[u.role];
  const espace = "/" + accueil.split("/")[1];
  redirect(suite && suite.startsWith(`${espace}/`) ? suite : accueil);
}
