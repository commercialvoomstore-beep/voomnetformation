import Link from "next/link";
import { Menu } from "lucide-react";
import { utilisateurCourant, ACCUEIL_PAR_ROLE } from "@/lib/auth";
import { LienBouton } from "@/components/ui";
import { Logo } from "./Logo";

const LIENS = [
  { href: "/offres", label: "Offres d'emploi" },
  { href: "/metiers/serveur", label: "Métiers" },
  { href: "/a-propos", label: "À propos" },
  { href: "/contact", label: "Contact" },
];

export async function EnTetePublic() {
  const u = await utilisateurCourant();
  const actions = u ? (
    <LienBouton href={ACCUEIL_PAR_ROLE[u.role]} taille="sm">Mon espace</LienBouton>
  ) : (
    <>
      <LienBouton href="/connexion" variante="fantome" taille="sm">Connexion</LienBouton>
      <LienBouton href="/inscription" variante="accent" taille="sm">Inscription</LienBouton>
    </>
  );

  return (
    <header className="sticky top-0 z-30 border-b border-bordure bg-surface/95 backdrop-blur">
      <div className="conteneur flex h-16 items-center justify-between gap-4 sm:h-[72px]">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigation principale">
          {LIENS.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-md px-3 py-2 text-[15px] font-medium text-texte hover:bg-fond">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">{actions}</div>

        {/* Menu mobile sans JavaScript */}
        <details className="group relative lg:hidden">
          <summary className="flex size-10 cursor-pointer list-none items-center justify-center rounded-md border border-bordure [&::-webkit-details-marker]:hidden">
            <Menu className="size-5" aria-hidden />
            <span className="sr-only">Menu</span>
          </summary>
          <div className="absolute right-0 mt-2 w-64 rounded-[12px] border border-bordure bg-surface p-2 shadow-lg shadow-black/5">
            {LIENS.map((l) => (
              <Link key={l.href} href={l.href} className="block rounded-md px-3 py-2.5 font-medium hover:bg-fond">
                {l.label}
              </Link>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-bordure pt-3">{actions}</div>
          </div>
        </details>
      </div>
    </header>
  );
}
