"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Ferme les menus déroulants (<details>) de l'en-tête au changement de page et au clic extérieur. */
export function FermerMenus() {
  const chemin = usePathname();

  useEffect(() => {
    document.querySelectorAll<HTMLDetailsElement>("header details[open]").forEach((d) => (d.open = false));
  }, [chemin]);

  useEffect(() => {
    const surClic = (e: MouseEvent) => {
      document.querySelectorAll<HTMLDetailsElement>("header details[open]").forEach((d) => {
        if (!d.contains(e.target as Node)) d.open = false;
      });
    };
    const surTouche = (e: KeyboardEvent) => {
      if (e.key === "Escape") document.querySelectorAll<HTMLDetailsElement>("header details[open]").forEach((d) => (d.open = false));
    };
    document.addEventListener("click", surClic);
    document.addEventListener("keydown", surTouche);
    return () => {
      document.removeEventListener("click", surClic);
      document.removeEventListener("keydown", surTouche);
    };
  }, []);

  return null;
}
