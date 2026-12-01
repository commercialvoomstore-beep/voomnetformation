import Link from "next/link";
import { Bell, ChevronDown, Menu } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { depuis } from "@/lib/format";
import { Avatar, cx } from "@/components/ui";
import { Deconnexion } from "@/components/auth/Deconnexion";
import { Logo } from "./Logo";
import { NavLien } from "./NavLien";
import { marquerNotificationsLues } from "./actions";

export type ElementNav = { href: string; label: string; icone: LucideIcon };

const menuFlottant =
  "absolute right-0 z-40 mt-2 rounded-[12px] border border-bordure bg-surface shadow-lg shadow-black/5";
const summary = "flex cursor-pointer list-none items-center [&::-webkit-details-marker]:hidden";

export async function EnTeteEspace({
  userId,
  accueil,
  nav,
  nom,
  sousTitre,
  prenom,
  nomFamille,
  liensCompte = [],
  sansLogo = false,
}: {
  userId: string;
  accueil: string;
  nav: ElementNav[];
  nom: string;
  sousTitre?: string;
  prenom?: string;
  nomFamille?: string;
  liensCompte?: { href: string; label: string }[];
  /** Back-office : le logo est déjà dans la barre latérale. */
  sansLogo?: boolean;
}) {
  const [nonLues, dernieres] = await Promise.all([
    prisma.notification.count({ where: { userId, lu: false } }),
    prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 6 }),
  ]);

  return (
    <header className="sticky top-0 z-30 border-b border-bordure bg-surface">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:h-[72px] sm:px-6">
        {!sansLogo && <Logo href={accueil} compact />}

        <nav className="ml-4 hidden items-center gap-1 xl:flex" aria-label="Navigation de l'espace">
          {nav.map(({ href, label, icone: I }) => (
            <NavLien key={href} href={href}>
              <I className="size-4" aria-hidden /> {label}
            </NavLien>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          {/* Notifications */}
          <details className="relative">
            <summary
              className={cx(summary, "relative size-10 justify-center rounded-full hover:bg-fond")}
            >
              <Bell className="size-5" aria-hidden />
              <span className="sr-only">
                Notifications{nonLues ? ` (${nonLues} non lues)` : ""}
              </span>
              {nonLues > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex size-5 items-center justify-center rounded-full bg-erreur text-[11px] font-bold text-white">
                  {nonLues > 9 ? "9+" : nonLues}
                </span>
              )}
            </summary>
            <div className={cx(menuFlottant, "w-[min(22rem,calc(100vw-2rem))]")}>
              <div className="flex items-center justify-between border-b border-bordure px-4 py-3">
                <p className="font-semibold">Notifications</p>
                {nonLues > 0 && (
                  <form action={marquerNotificationsLues}>
                    <button className="text-xs font-medium text-primaire hover:underline">
                      Tout marquer comme lu
                    </button>
                  </form>
                )}
              </div>
              {dernieres.length ? (
                <ul className="max-h-96 divide-y divide-bordure overflow-y-auto">
                  {dernieres.map((n) => (
                    <li key={n.id} className={cx("px-4 py-3 text-sm", !n.lu && "bg-accent-50/60")}>
                      <Link href={n.lien ?? accueil} className="block">
                        <p className="font-semibold">{n.titre}</p>
                        <p className="mt-0.5 line-clamp-2 text-texte-doux">{n.contenu}</p>
                        <p className="mt-1 text-xs text-texte-doux">{depuis(n.createdAt)}</p>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-4 py-6 text-center text-sm text-texte-doux">
                  Aucune notification.
                </p>
              )}
            </div>
          </details>

          <span className="hidden h-8 w-px bg-bordure sm:block xl:hidden" aria-hidden />

          {/* Compte */}
          <details className="relative">
            <summary className={cx(summary, "gap-2.5 rounded-[10px] p-1 hover:bg-fond")}>
              <Avatar prenom={prenom ?? nom} nom={nomFamille} taille="sm" />
              <span className="hidden text-left leading-tight sm:block xl:hidden">
                <span className="block max-w-44 truncate text-sm font-semibold">{nom}</span>
                {sousTitre && (
                  <span className="block max-w-44 truncate text-xs text-texte-doux">
                    {sousTitre}
                  </span>
                )}
              </span>
              <ChevronDown
                className="hidden size-4 text-texte-doux sm:block xl:hidden"
                aria-hidden
              />
            </summary>
            <div className={cx(menuFlottant, "w-60 p-2")}>
              <div className="mb-1 border-b border-bordure px-3 pt-1 pb-2.5">
                <p className="truncate text-sm font-semibold">{nom}</p>
                {sousTitre && <p className="truncate text-xs text-texte-doux">{sousTitre}</p>}
              </div>
              {liensCompte.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="block rounded-md px-3 py-2 text-sm hover:bg-fond"
                >
                  {l.label}
                </Link>
              ))}
              <Link href="/" className="block rounded-md px-3 py-2 text-sm hover:bg-fond">
                Site public
              </Link>
              <Deconnexion className="w-full rounded-md px-3 py-2 text-erreur hover:bg-erreur-50" />
            </div>
          </details>

          {/* Navigation mobile */}
          {nav.length > 0 && (
            <details className="relative xl:hidden">
              <summary
                className={cx(summary, "size-10 justify-center rounded-md border border-bordure")}
              >
                <Menu className="size-5" aria-hidden />
                <span className="sr-only">Menu</span>
              </summary>
              <nav
                className={cx(menuFlottant, "flex w-64 flex-col gap-1 p-2")}
                aria-label="Navigation de l'espace"
              >
                {nav.map(({ href, label, icone: I }) => (
                  <NavLien key={href} href={href} mobile>
                    <I className="size-4" aria-hidden /> {label}
                  </NavLien>
                ))}
              </nav>
            </details>
          )}
        </div>
      </div>
    </header>
  );
}
