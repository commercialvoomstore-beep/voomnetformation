import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import type { Ton } from "@/lib/labels";
import { initiales } from "@/lib/format";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

// ── Boutons ────────────────────────────────────────────────
type Variante = "primaire" | "accent" | "contour" | "danger" | "fantome";
type Taille = "sm" | "md" | "lg";

const VARIANTES: Record<Variante, string> = {
  primaire: "bg-primaire text-white hover:bg-primaire-700",
  accent: "bg-accent text-white hover:bg-accent-600",
  contour: "border border-primaire/80 bg-surface text-primaire hover:bg-primaire-50",
  danger: "border border-erreur bg-surface text-erreur hover:bg-erreur-50",
  fantome: "text-primaire hover:bg-primaire-50",
};
const TAILLES: Record<Taille, string> = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-4 text-[15px]",
  lg: "h-12 px-6 text-base",
};

export function classesBouton(variante: Variante = "primaire", taille: Taille = "md", extra?: string) {
  return cx(
    "inline-flex items-center justify-center gap-2 rounded-[8px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50",
    VARIANTES[variante],
    TAILLES[taille],
    extra,
  );
}

export function Bouton({
  variante,
  taille,
  className,
  ...props
}: ComponentProps<"button"> & { variante?: Variante; taille?: Taille }) {
  return <button className={classesBouton(variante, taille, className)} {...props} />;
}

export function LienBouton({
  variante,
  taille,
  className,
  ...props
}: ComponentProps<typeof Link> & { variante?: Variante; taille?: Taille }) {
  return <Link className={classesBouton(variante, taille, className)} {...props} />;
}

// ── Badges ─────────────────────────────────────────────────
const TONS: Record<Ton, string> = {
  primaire: "bg-primaire text-white",
  accent: "bg-accent-50 text-accent-600 ring-1 ring-accent/30",
  succes: "bg-succes-50 text-succes",
  ambre: "bg-ambre-50 text-ambre",
  erreur: "bg-erreur text-white",
  info: "bg-info-50 text-info",
  neutre: "bg-fond text-texte-doux ring-1 ring-bordure",
};

export function Badge({
  ton = "neutre",
  icone: Icone,
  children,
  className,
}: {
  ton?: Ton;
  icone?: LucideIcon;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap",
        TONS[ton],
        className,
      )}
    >
      {Icone && <Icone className="size-3.5" aria-hidden />}
      {children}
    </span>
  );
}

// ── Divers ─────────────────────────────────────────────────
export function Avatar({ prenom, nom, taille = "md" }: { prenom?: string | null; nom?: string | null; taille?: "sm" | "md" | "lg" }) {
  const t = { sm: "size-9 text-sm", md: "size-12 text-base", lg: "size-16 text-xl" }[taille];
  return (
    <span className={cx("inline-flex shrink-0 items-center justify-center rounded-full bg-primaire font-bold text-white", t)} aria-hidden>
      {initiales(prenom, nom)}
    </span>
  );
}

export function CarteStat({
  icone: Icone,
  valeur,
  libelle,
  ton = "primaire",
}: {
  icone: LucideIcon;
  valeur: ReactNode;
  libelle: string;
  ton?: "primaire" | "succes" | "accent";
}) {
  const fond = { primaire: "bg-primaire", succes: "bg-succes", accent: "bg-accent" }[ton];
  return (
    <div className="carte flex items-center gap-4 p-4 sm:p-5">
      <span className={cx("flex size-12 shrink-0 items-center justify-center rounded-full text-white sm:size-14", fond)}>
        <Icone className="size-6" aria-hidden />
      </span>
      <div className="min-w-0">
        <div className="text-2xl font-bold tracking-tight sm:text-3xl">{valeur}</div>
        <div className="text-sm text-texte-doux">{libelle}</div>
      </div>
    </div>
  );
}

export function TitreSection({ icone: Icone, titre, action }: { icone?: LucideIcon; titre: string; action?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <h2 className="flex items-center gap-2 text-lg sm:text-xl">
        {Icone && <Icone className="size-5 text-primaire" aria-hidden />}
        {titre}
      </h2>
      {action}
    </div>
  );
}

export function Vide({ icone: Icone, titre, texte, action }: { icone: LucideIcon; titre: string; texte?: string; action?: ReactNode }) {
  return (
    <div className="carte flex flex-col items-center px-6 py-12 text-center">
      <Icone className="mb-3 size-10 text-texte-doux/50" aria-hidden />
      <p className="font-semibold">{titre}</p>
      {texte && <p className="mt-1 max-w-md text-sm text-texte-doux">{texte}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Alerte({ ton = "info", titre, children }: { ton?: "info" | "ambre" | "erreur" | "succes"; titre?: string; children?: ReactNode }) {
  const c = {
    info: "border-info/30 bg-info-50 text-info",
    ambre: "border-ambre/30 bg-ambre-50 text-ambre",
    erreur: "border-erreur/30 bg-erreur-50 text-erreur",
    succes: "border-succes/30 bg-succes-50 text-succes",
  }[ton];
  return (
    <div role={ton === "erreur" ? "alert" : "status"} className={cx("rounded-[8px] border px-4 py-3 text-sm", c)}>
      {titre && <p className="font-semibold">{titre}</p>}
      {children && <div className={titre ? "mt-0.5" : ""}>{children}</div>}
    </div>
  );
}
