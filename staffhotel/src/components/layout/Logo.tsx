import Link from "next/link";
import { ChefHat } from "lucide-react";
import { SITE } from "@/lib/config";
import { cx } from "@/components/ui";

export function Logo({ clair = false, href = "/", compact = false, sansSlogan = false }: { clair?: boolean; href?: string; compact?: boolean; sansSlogan?: boolean }) {
  return (
    <Link href={href} className="flex shrink-0 items-center gap-2.5" aria-label={`${SITE.nom} — accueil`}>
      <span className="flex size-10 items-center justify-center rounded-[10px] bg-accent text-white">
        <ChefHat className="size-6" aria-hidden />
      </span>
      <span className="leading-tight">
        <span className={cx("block text-lg font-bold tracking-tight whitespace-nowrap", clair ? "text-white" : "text-primaire")}>
          {SITE.nom}
        </span>
        <span className={cx("hidden text-[11px] whitespace-nowrap", sansSlogan ? "" : compact ? "sm:block xl:hidden" : "sm:block", clair ? "text-white/75" : "text-texte-doux")}>
          {SITE.slogan}
        </span>
      </span>
    </Link>
  );
}
