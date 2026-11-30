"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";
import { cx } from "@/components/ui";

export function Deconnexion({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/" })}
      className={cx("inline-flex items-center gap-2 text-sm font-medium", className)}
    >
      <LogOut className="size-4" aria-hidden /> Se déconnecter
    </button>
  );
}
