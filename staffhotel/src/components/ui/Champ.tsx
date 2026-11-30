import type { ReactNode } from "react";

/** Libellé + champ + message d'erreur, avec les attributs ARIA reliés. */
export function Champ({
  id,
  label,
  erreur,
  aide,
  optionnel,
  children,
}: {
  id: string;
  label: string;
  erreur?: string;
  aide?: string;
  optionnel?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="etiquette">
        {label}
        {optionnel && <span className="ml-1 font-normal text-texte-doux">(facultatif)</span>}
      </label>
      {children}
      {aide && !erreur && <p id={`${id}-aide`} className="mt-1 text-xs text-texte-doux">{aide}</p>}
      {erreur && <p id={`${id}-erreur`} className="mt-1 text-sm text-erreur">{erreur}</p>}
    </div>
  );
}

export function ariaChamp(id: string, erreur?: string) {
  return erreur ? { "aria-invalid": true as const, "aria-describedby": `${id}-erreur` } : {};
}
