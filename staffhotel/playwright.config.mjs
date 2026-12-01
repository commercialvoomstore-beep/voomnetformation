// Tests de bout en bout : `npm run test:e2e` (voir README).
import { defineConfig } from "@playwright/test";

const PORT = 3100;

export default defineConfig({
  testDir: "./tests/e2e",
  testMatch: "*.spec.mjs",
  // Les tests partagent une base de données : un seul à la fois, dans l'ordre.
  workers: 1,
  fullyParallel: false,
  timeout: 5 * 60_000,
  expect: { timeout: 15_000 },
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "off",
    actionTimeout: 30_000,
    // Navigateur déjà installé ailleurs (ex. conteneur CI) : PLAYWRIGHT_CHROMIUM_PATH=/chemin/chromium
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM_PATH ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH } : {},
  },
  globalSetup: "./tests/e2e/preparation.mjs",
  webServer: {
    // Les codes de vérification (SMS simulés) sont lus dans ce journal par les tests.
    command: `mkdir -p .e2e && npx next start -p ${PORT} > .e2e/serveur.log 2>&1`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 60_000,
    env: { NEXTAUTH_URL: `http://localhost:${PORT}` },
  },
});
