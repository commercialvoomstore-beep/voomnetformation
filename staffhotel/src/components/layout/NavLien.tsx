"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "@/components/ui";

export function NavLien({ href, children, mobile }: { href: string; children: React.ReactNode; mobile?: boolean }) {
  const actif = usePathname().startsWith(href);
  return (
    <Link
      href={href}
      aria-current={actif ? "page" : undefined}
      className={cx(
        "inline-flex items-center gap-2 rounded-[8px] font-medium whitespace-nowrap transition-colors",
        mobile ? "px-3 py-2.5" : "px-3 py-2 text-sm",
        actif ? "bg-primaire text-white" : "text-texte hover:bg-fond",
      )}
    >
      {children}
    </Link>
  );
}
