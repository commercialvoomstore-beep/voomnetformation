import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Stockage } from "./index";

export class StockageLocal implements Stockage {
  private racine: string;

  constructor(dossier: string) {
    this.racine = path.resolve(dossier);
  }

  // Empêche toute sortie du dossier racine (« ../ »).
  private chemin(cle: string) {
    const p = path.resolve(this.racine, cle);
    if (!p.startsWith(this.racine + path.sep)) throw new Error("Clé de stockage invalide");
    return p;
  }

  async enregistrer(cle: string, contenu: Buffer) {
    const p = this.chemin(cle);
    await mkdir(path.dirname(p), { recursive: true });
    await writeFile(p, contenu);
  }

  async lire(cle: string) {
    try {
      return await readFile(this.chemin(cle));
    } catch {
      return null;
    }
  }

  async supprimer(cle: string) {
    await rm(this.chemin(cle), { force: true });
  }
}
