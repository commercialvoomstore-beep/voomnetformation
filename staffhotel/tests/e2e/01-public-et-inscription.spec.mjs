// Pages publiques, inscription, connexion et rôles
import { test, expect, devices } from "@playwright/test";
import { B, CAPTURES, journalServeur, ok, reinitialiser } from "./outils.mjs";

test("Pages publiques, inscription, connexion et rôles", async ({ browser }) => {
  reinitialiser();

  const errs = [];
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push(e.message));
  // Les 401 des tentatives de connexion refusées sont attendus.
  page.on('console', m => m.type() === 'error' && !m.text().includes('401') && errs.push(m.text()));

  for (const [p, f] of [['/', 'accueil'], ['/offres', 'offres'], ['/metiers/receptionniste', 'metier'], ['/contact', 'contact'], ['/inscription?type=employeur', 'inscription-employeur']]) {
    await page.goto(B + p); await page.waitForLoadState('networkidle'); await page.screenshot({ path: CAPTURES + '' + f + '.png', fullPage: true });
  }
  // filtres
  await page.goto(B + '/offres'); await page.waitForLoadState('networkidle');
  const total = await page.locator('article').count();
  await page.getByLabel('Cuisinier(ère)').last().check(); await page.getByRole('button', { name: 'Appliquer les filtres' }).last().click();
  await page.waitForURL(/metier=cuisinier/);
  const filtre = await page.locator('article').count();
  ok(filtre > 0 && filtre < total, `filtre métier (${total} → ${filtre})`);
  await page.locator('article a').first().click(); await page.waitForURL(/\/offres\/.+/);
  await page.screenshot({ path: CAPTURES + 'offre.png', fullPage: true });
  await page.getByRole('link', { name: 'Postuler' }).click();
  await page.waitForURL(/connexion\?suite=/); ok(true, 'Postuler non connecté → connexion');

  // contact
  await page.goto(B + '/contact'); await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: 'Envoyer' }).click();
  await page.getByText('Indiquez votre nom.').waitFor(); ok(true, 'contact : erreurs de validation');
  await page.fill('#nom', 'Test Contact'); await page.fill('#telephone', '0707070707'); await page.fill('#message', 'Besoin de 2 serveurs pour samedi.');
  await page.getByRole('button', { name: 'Envoyer' }).click();
  await page.getByText('Message envoyé').waitFor(); ok(true, 'contact envoyé');

  // inscription candidat + code
  await page.goto(B + '/inscription?type=candidat'); await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: /Créer mon compte candidat/ }).click();
  await page.getByText('Prénom requis.').waitFor(); ok(true, 'inscription : validation');
  await page.fill('#prenom', 'Yannick'); await page.fill('#nom', 'Gbané'); await page.fill('#telephone', '01 23 45 67 89');
  await page.selectOption('#metierId', { label: 'Barman / Barmaid' }); await page.fill('#motDePasse', 'Barman2025');
  await page.check('input[name=cgu]'); await page.getByRole('button', { name: /Créer mon compte candidat/ }).click();
  await page.waitForURL(/verification\?u=/); await page.screenshot({ path: CAPTURES + 'verification.png' });
  // connexion avant vérification
  const verifUrl = page.url();
  await page.goto(B + '/connexion'); await page.waitForLoadState('networkidle'); await page.fill('#identifiant', '0123456789'); await page.fill('#motDePasse', 'Barman2025');
  await page.getByRole('button', { name: 'Se connecter' }).click();
  await page.getByText("pas encore vérifié").waitFor(); ok(true, 'connexion bloquée avant vérification');
  await page.goto(verifUrl); await page.waitForLoadState('networkidle');
  await page.fill('#code', '000000'); await page.getByRole('button', { name: 'Vérifier' }).click();
  await page.getByText(/Code incorrect|expiré/).waitFor(); ok(true, 'mauvais code refusé');
  const log = journalServeur();
  const code = [...log.matchAll(/\+2250123456789 : (\d{6})/g)].pop()[1];
  await page.fill('#code', code); await page.getByRole('button', { name: 'Vérifier' }).click();
  await page.waitForURL(/connexion\?verifie=1/); ok(true, 'code correct → connexion');
  await page.fill('#identifiant', '01 23 45 67 89'); await page.fill('#motDePasse', 'Barman2025');
  await page.getByRole('button', { name: 'Se connecter' }).click();
  await page.waitForURL(/candidat\/tableau-de-bord/); ok(true, 'nouveau candidat connecté par téléphone');
  // accès interdit à /admin
  await page.goto(B + '/admin/tableau-de-bord'); ok(page.url().includes('/candidat/'), 'candidat redirigé hors /admin');
  await page.locator('header details').nth(1).locator('summary').click(); await page.getByRole('button', { name: 'Se déconnecter' }).click(); await page.waitForURL(B + '/');

  // rôles de démo
  for (const [email, dest] of [['admin@talenthotel.ci', '/admin/'], ['employeur@talenthotel.ci', '/employeur/'], ['candidat@talenthotel.ci', '/candidat/'], ['cheztantie@resto.ci', '/employeur/']]) {
    await ctx.clearCookies();
    await page.goto(B + '/connexion'); await page.waitForLoadState('networkidle'); await page.fill('#identifiant', email); await page.fill('#motDePasse', 'Demo2025!');
    await page.getByRole('button', { name: 'Se connecter' }).click();
    await page.waitForURL(u => u.pathname.startsWith(dest)); ok(true, `${email} → ${dest}`);
  }
  await ctx.clearCookies();
  await page.goto(B + '/connexion'); await page.waitForLoadState('networkidle'); await page.fill('#identifiant', 'admin@talenthotel.ci'); await page.fill('#motDePasse', 'mauvais');
  await page.getByRole('button', { name: 'Se connecter' }).click();
  await page.getByText('Identifiant ou mot de passe incorrect.').waitFor(); ok(true, 'mauvais mot de passe refusé');
  // suite après connexion
  await ctx.clearCookies();
  await page.goto(B + '/candidat/tableau-de-bord?x=1'); await page.waitForLoadState('networkidle');
  await page.fill('#identifiant', 'candidat@talenthotel.ci'); await page.fill('#motDePasse', 'Demo2025!');
  await page.getByRole('button', { name: 'Se connecter' }).click();
  await page.waitForURL(/candidat\/tableau-de-bord/); ok(true, 'retour à la page demandée après connexion');

  // mobile
  const m = await browser.newContext({ ...devices['iPhone 13'] });
  const mp = await m.newPage();
  for (const [p, f] of [['/', 'm-accueil'], ['/offres', 'm-offres']]) {
    await mp.goto(B + p);
    const sw = await mp.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    ok(!sw, `pas de défilement horizontal mobile ${p}`);
    await mp.screenshot({ path: CAPTURES + '' + f + '.png', fullPage: true });
  }
  await mp.locator('header summary').click(); await mp.screenshot({ path: CAPTURES + 'm-menu.png' });
  expect(errs, 'erreurs JavaScript dans les pages').toEqual([]);
});
