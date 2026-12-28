import type { Metadata } from "next";
import { SHARED_METADATA } from "@/lib/seo";
import AdminDashboard from "./AdminDashboard";

export const metadata: Metadata = {
  title: "Tableau de bord des candidatures | Voomnet Formation",
  description:
    "Suivi des candidatures reçues via le formulaire d'inscription : statistiques, filtres et gestion des statuts.",
  robots: "noindex",
  openGraph: {
    ...SHARED_METADATA.openGraph,
    title: "Tableau de bord des candidatures",
    description: "Statistiques et suivi des candidatures Voomnet Formation.",
  },
  twitter: SHARED_METADATA.twitter,
};

export default function Page() {
  return <AdminDashboard />;
}
