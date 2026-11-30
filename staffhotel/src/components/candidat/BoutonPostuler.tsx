"use client";

import { useFormStatus } from "react-dom";
import { classesBouton } from "@/components/ui";

export function BoutonEnvoi({
  children,
  enCours = "Envoi…",
  variante = "accent",
  className,
}: {
  children: React.ReactNode;
  enCours?: string;
  variante?: "accent" | "primaire" | "contour" | "danger" | "fantome";
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={classesBouton(variante, "md", className)}>
      {pending ? enCours : children}
    </button>
  );
}
