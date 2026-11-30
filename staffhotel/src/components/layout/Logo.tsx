import Link from "next/link";
import { ChefHat } from "lucide-react";
import { SITE } from "@/lib/config";
import { cx } from "@/components/ui";

export function Logo({ clair = false, href = "/" }: { clair?: boolean; href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5" aria-label={`${SITE.nom} — accueil`}>
      <span className="flex size-10 items-center justify-center rounded-[10px] bg-accent text-white">
        <ChefHat className="size-6" aria-hidden />
      </span>
      <span className="leading-tight">
        <span className={cx("block text-lg font-bold tracking-tight", clair ? "text-white" : "text-primaire")}>
          {SITE.nom}
        </span>
        <span className={cx("hidden text-[11px] sm:block", clair ? "text-white/75" : "text-texte-doux")}>
          {SITE.slogan}
        </span>
      </span>
    </Link>
  );
}
