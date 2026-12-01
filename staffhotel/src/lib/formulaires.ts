import { z } from "zod";

/** État commun renvoyé par les actions de formulaire. */
export type EtatForm = {
  erreurs?: Record<string, string>;
  /** Saisie renvoyée en cas d'erreur, pour ne pas vider le formulaire. */
  valeurs?: Record<string, string | string[]>;
  /** Change à chaque réponse : sert de `key` pour remonter le formulaire. */
  n?: number;
  ok?: string;
};

export function valeursDe(fd: FormData) {
  const v: Record<string, string | string[]> = {};
  for (const k of new Set(fd.keys())) {
    if (k.startsWith("$")) continue;
    const tout = fd.getAll(k).filter((x): x is string => typeof x === "string");
    if (tout.length) v[k] = tout.length > 1 ? tout : tout[0];
  }
  return v;
}

export function echec(e: z.ZodError | Record<string, string>, fd: FormData): EtatForm {
  const erreurs: Record<string, string> = {};
  if (e instanceof z.ZodError) for (const i of e.issues) erreurs[String(i.path[0])] ??= i.message;
  else Object.assign(erreurs, e);
  return { erreurs, valeurs: valeursDe(fd), n: Date.now() };
}

export const reussite = (ok: string): EtatForm => ({ ok, n: Date.now() });
