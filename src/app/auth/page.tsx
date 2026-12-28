import type { Metadata } from "next";
import { SHARED_METADATA } from "@/lib/seo";
import AuthPage from "./AuthPage";

export const metadata: Metadata = {
  title: "Espace administrateur | Voomnet Formation",
  description:
    "Connexion à l'espace administrateur Voomnet Formation pour consulter les candidatures reçues.",
  robots: "noindex",
  openGraph: {
    ...SHARED_METADATA.openGraph,
    title: "Espace administrateur | Voomnet Formation",
    description: "Connexion sécurisée au tableau de bord des candidatures.",
  },
  twitter: SHARED_METADATA.twitter,
};

export default function Page() {
  return <AuthPage />;
}
