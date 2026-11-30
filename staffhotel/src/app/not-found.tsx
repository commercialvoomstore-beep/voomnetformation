import Link from "next/link";
import { Logo } from "@/components/layout/Logo";

export default function PageIntrouvable() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 px-4 text-center">
      <Logo />
      <h1 className="text-3xl">Page introuvable</h1>
      <p className="text-texte-doux">Cette page n&apos;existe pas ou n&apos;est plus disponible.</p>
      <Link href="/" className="lien">Retour à l&apos;accueil</Link>
    </div>
  );
}
