// Outils partagés des tests de bout en bout.
import { execSync } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import { expect } from "@playwright/test";

export const RACINE = path.resolve(import.meta.dirname, "../..");
export const B = process.env.E2E_URL ?? "http://localhost:3100";
export const FICHIERS = path.join(import.meta.dirname, "fichiers") + "/";
export const CAPTURES = path.join(RACINE, "test-results", "captures") + "/";
export const JOURNAL_SERVEUR = path.join(RACINE, ".e2e", "serveur.log");

/** Lit une variable du fichier .env (Playwright ne le charge pas). */
function lireEnv(cle) {
  if (process.env[cle]) return process.env[cle];
  const f = path.join(RACINE, ".env");
  if (!existsSync(f)) return undefined;
  const m = readFileSync(f, "utf8").match(new RegExp(`^${cle}="?([^"\\n]*)"?`, "m"));
  return m?.[1];
}
export const DATABASE_URL = lireEnv("DATABASE_URL");
// psql ne comprend pas le paramètre Prisma « schema »
const URL_PSQL = DATABASE_URL?.replace(/([?&])schema=[^&]*&?/, "$1").replace(/[?&]$/, "");

/**
 * Sécurité : les tests VIDENT la base (seed). On refuse toute base qui n'est
 * pas locale, sauf accord explicite E2E_BASE_JETABLE=1.
 */
export function verifierBaseDeTest() {
  if (!DATABASE_URL) throw new Error("DATABASE_URL introuvable (.env).");
  const locale = /@(localhost|127\.0\.0\.1)(:\d+)?\//.test(DATABASE_URL) || /host=\/(tmp|var\/run)/.test(DATABASE_URL);
  if (!locale && process.env.E2E_BASE_JETABLE !== "1") {
    throw new Error("Les tests e2e effacent la base : DATABASE_URL doit pointer vers une base locale (ou définir E2E_BASE_JETABLE=1).");
  }
}

/** Requête SQL directe (vérifications d'état en base). Renvoie le texte brut de psql. */
export const sql = (q) =>
  execSync(`psql "${URL_PSQL}" -At -c "${q.replace(/"/g, '\\"')}"`, { stdio: ["ignore", "pipe", "pipe"] })
    .toString()
    .trim();

/** Remet la base et le stockage dans l'état des données de démonstration. */
export function reinitialiser() {
  verifierBaseDeTest();
  rmSync(path.join(RACINE, "stockage-local"), { recursive: true, force: true });
  execSync("npx prisma db seed", { cwd: RACINE, stdio: "ignore" });
}

export const journalServeur = () => readFileSync(JOURNAL_SERVEUR, "utf8");

/** Dernier code de vérification « envoyé » (simulé dans les logs) à ce numéro. */
export function codeVerification(telephone) {
  const t = telephone.replace("+", "\\+");
  const tous = [...journalServeur().matchAll(new RegExp(`${t} : (\\d{6})`, "g"))];
  if (!tous.length) throw new Error(`Aucun code trouvé pour ${telephone}`);
  return tous.pop()[1];
}

/** Assertion « douce » : le test continue et liste tous les écarts à la fin. */
export const ok = (condition, message) => expect.soft(Boolean(condition), message).toBe(true);

export async function connexion(page, id, mdp = "Demo2025!") {
  await page.context().clearCookies();
  await page.goto(B + "/connexion");
  await page.waitForLoadState("networkidle");
  await page.fill("#identifiant", id);
  await page.fill("#motDePasse", mdp);
  await page.getByRole("button", { name: "Se connecter" }).click();
  await page.waitForURL((u) => !u.pathname.startsWith("/connexion"));
  await page.waitForLoadState("networkidle");
}

export const aller = async (page, p) => {
  await page.goto(B + p);
  await page.waitForLoadState("networkidle");
};
export const fuites = (html, quoi) => quoi.filter((x) => html.includes(x));
export const idDemande = (intitule) => sql(`select id from demandes_personnel where intitule='${intitule}'`);
export const idCandidat = (prenom) => sql(`select user_id from candidats where prenom='${prenom}'`);
export const carteProp = (page, nom) => page.locator("main li.rounded-\\[12px\\]", { hasText: nom });
