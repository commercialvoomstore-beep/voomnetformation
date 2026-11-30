import "server-only";
import { randomUUID } from "node:crypto";
import { StockageLocal } from "./local";

/**
 * Interface de stockage des fichiers. V1 : disque local, dans un dossier PRIVÉ
 * (hors de /public). Les fichiers sont servis par /api/fichiers/[...cle] après
 * contrôle des droits. Pour passer sur S3 (ou R2, Scaleway…), écrire une classe
 * qui implémente cette interface et la sélectionner ci-dessous.
 */
export interface Stockage {
  enregistrer(cle: string, contenu: Buffer, mimeType: string): Promise<void>;
  lire(cle: string): Promise<Buffer | null>;
  supprimer(cle: string): Promise<void>;
}

export const stockage: Stockage = new StockageLocal(process.env.STOCKAGE_DIR ?? "./stockage-local");

export const TAILLE_MAX = 5 * 1024 * 1024; // 5 Mo
export const TYPES_ACCEPTES: Record<string, string> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export type ResultatDepot = { ok: true; cle: string; nom: string; taille: number; mime: string } | { ok: false; erreur: string };

/** Contrôle et enregistre un fichier envoyé par formulaire. */
export async function deposer(fichier: File | null, dossier: string, typesAutorises = TYPES_ACCEPTES): Promise<ResultatDepot> {
  if (!fichier || fichier.size === 0) return { ok: false, erreur: "Choisissez un fichier." };
  if (fichier.size > TAILLE_MAX) return { ok: false, erreur: "Fichier trop lourd (5 Mo maximum)." };
  const ext = typesAutorises[fichier.type];
  if (!ext) return { ok: false, erreur: "Format accepté : PDF, JPG, PNG ou WebP." };
  const contenu = Buffer.from(await fichier.arrayBuffer());
  if (!signatureValide(contenu, fichier.type)) return { ok: false, erreur: "Le contenu du fichier ne correspond pas à son format." };
  const cle = `${dossier}/${randomUUID()}.${ext}`;
  await stockage.enregistrer(cle, contenu, fichier.type);
  return { ok: true, cle, nom: fichier.name.slice(0, 200), taille: fichier.size, mime: fichier.type };
}

// Vérifie les premiers octets : un .exe renommé en .pdf est refusé.
function signatureValide(b: Buffer, mime: string) {
  const debut = (sig: number[], decalage = 0) => sig.every((o, i) => b[i + decalage] === o);
  switch (mime) {
    case "application/pdf":
      return debut([0x25, 0x50, 0x44, 0x46]); // %PDF
    case "image/jpeg":
      return debut([0xff, 0xd8, 0xff]);
    case "image/png":
      return debut([0x89, 0x50, 0x4e, 0x47]);
    case "image/webp":
      return debut([0x52, 0x49, 0x46, 0x46]) && debut([0x57, 0x45, 0x42, 0x50], 8);
    default:
      return false;
  }
}
