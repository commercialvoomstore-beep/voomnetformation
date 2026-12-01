"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "@/components/ui";

export function LienSidebar({ href, compteur, children }: { href: string; compteur?: number; children: React.ReactNode }) {
  const actif = usePathname().startsWith(href);
  return (
    <Link
      href={href}
      aria-current={actif ? "page" : undefined}
      className={cx(
        "flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[15px] font-medium transition-colors",
        actif ? "bg-accent text-white" : "text-white/85 hover:bg-white/10 hover:text-white",
      )}
    >
      {children}
      {compteur ? (
        <span className={cx("ml-auto rounded-full px-2 text-xs font-bold", actif ? "bg-white/25" : "bg-accent text-white")}>{compteur}</span>
      ) : null}
    </Link>
  );
}
