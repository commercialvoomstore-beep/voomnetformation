// Espace candidat : profil, candidature, documents
import { test, expect, devices } from "@playwright/test";
import { B, CAPTURES, FICHIERS, codeVerification, connexion, journalServeur, ok, reinitialiser } from "./outils.mjs";

test("Espace candidat : profil, candidature, documents", async ({ browser }) => {
  reinitialiser();

  const errs = [];
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push(e.message));

  // ── Awa : profil complet et vérifié
  await connexion(page, 'candidat@talenthotel.ci');
  ok(page.url().endsWith('/candidat/tableau-de-bord'), 'Awa arrive sur son tableau de bord');
  await page.waitForLoadState('networkidle');
  ok(await page.getByText('Bonjour Awa !').isVisible(), 'accueil personnalisé');
  ok(await page.getByText('Profil complété à 100 %').isVisible(), 'complétion 100 %');
  ok(await page.getByText('pour vos métiers').isVisible(), 'offres filtrées sur ses métiers par défaut');
  await page.screenshot({ path: CAPTURES + 'c-tableau.png', fullPage: true });
  // bannière de notification
  const banniere = page.getByRole('button', { name: 'Masquer la notification' });
  ok(await banniere.isVisible(), 'bannière nouvelle offre');
  await banniere.click(); await page.waitForLoadState('networkidle');
  await page.waitForTimeout(500);
  ok(!(await page.getByRole('button', { name: 'Masquer la notification' }).isVisible()), 'bannière masquée');
  ok((await page.getByText('Candidature envoyée').count()) >= 1, 'offre déjà postulée marquée');
  // postuler en un clic
  const carte = page.locator('article', { hasText: 'Serveur(se) restaurant gastronomique' });
  await carte.getByRole('button', { name: 'Postuler' }).click();
  await page.waitForURL(/candidatures\?envoyee=/);
  ok(await page.getByText('Candidature envoyée', { exact: true }).isVisible(), 'candidature en un clic');
  const li = page.locator('li', { hasText: 'Serveur(se) restaurant gastronomique' });
  ok(await li.getByText('En attente').isVisible(), 'statut En attente');
  ok(await page.getByText("Profil retenu par l'employeur").isVisible(), 'statut issu de la proposition (réception)');
  await page.screenshot({ path: CAPTURES + 'c-candidatures.png', fullPage: true });
  await li.getByRole('button', { name: 'Retirer' }).click(); await page.waitForTimeout(800);
  ok(await page.locator('li', { hasText: 'Serveur(se) restaurant gastronomique' }).getByText('Retirée').isVisible(), 'candidature retirée');
  // repostuler possible après retrait
  await page.goto(B + '/candidat/tableau-de-bord?f=1');
  ok(await page.locator('article', { hasText: 'Serveur(se) restaurant gastronomique' }).getByRole('button', { name: 'Postuler' }).isVisible(), 'on peut repostuler après retrait');
  // profil : pages des étapes
  for (const n of [1, 2, 3, 6]) {
    await page.goto(B + '/candidat/profil?etape=' + n); await page.waitForLoadState('networkidle');
    await page.screenshot({ path: CAPTURES + `c-profil-${n}.png`, fullPage: true });
  }
  const lienDoc = await page.locator('a[aria-label^="Ouvrir"]').first().getAttribute('href');
  const r = await page.request.get(B + lienDoc); ok(r.status() === 200 && (await r.body()).slice(0, 4).toString() === '%PDF', 'Awa ouvre son propre document');
  ok(!(await page.locator('button[aria-label^="Supprimer cv"]').count()), 'document validé non supprimable');
  // menu notifications
  await page.locator('header summary').first().click();
  ok(await page.getByRole('paragraph').filter({ hasText: /^Notifications$/ }).isVisible(), 'menu notifications');

  // ── Nouveau candidat : postuler avec profil incomplet
  await ctx.clearCookies();
  await page.goto(B + '/inscription?type=candidat'); await page.waitForLoadState('networkidle');
  await page.fill('#prenom', 'Mariam'); await page.fill('#nom', 'Traoré'); await page.fill('#telephone', '0566778899');
  await page.selectOption('#metierId', { label: 'Serveur(se)' }); await page.fill('#motDePasse', 'Mariam2025');
  await page.check('input[name=cgu]'); await page.getByRole('button', { name: /Créer mon compte/ }).click();
  await page.waitForURL(/verification/); await page.waitForLoadState('networkidle');
  const code = codeVerification('+2250566778899');
  await page.fill('#code', code); await page.getByRole('button', { name: 'Vérifier' }).click(); await page.waitForURL(/verifie=1/);
  await connexion(page, '0566778899', 'Mariam2025');
  await page.waitForLoadState('networkidle');
  ok(await page.getByText(/Profil complété à \d+ %/).isVisible(), 'nouveau candidat : tableau de bord');
  // offre publique → Postuler
  await page.goto(B + '/offres?metier=serveur'); await page.locator('article a').first().click();
  await page.waitForURL(/\/offres\/[^?]+$/); const offreId = page.url().split('/').pop();
  await page.getByRole('link', { name: 'Postuler' }).click();
  await page.waitForURL(/profil\?etape=1&postuler=/);
  ok(await page.getByText(/Complétez votre profil pour postuler/).isVisible(), 'profil incomplet → renvoyé vers le profil');
  // étape 1 : erreur puis succès
  await page.fill('#dateNaissance', '');
  await page.getByRole('button', { name: 'Enregistrer et continuer' }).click();
  await page.getByText('Date de naissance requise.').waitFor(); ok(true, 'étape 1 : validation');
  await page.fill('#dateNaissance', '1998-05-14'); await page.selectOption('#quartierId', { label: 'Yopougon' });
  await page.setInputFiles('#photo', FICHIERS + 'faux.pdf');
  await page.getByRole('button', { name: 'Enregistrer et continuer' }).click();
  await page.getByText(/Format accepté/).waitFor(); ok(true, 'photo : mauvais format refusé');
  ok(await page.inputValue('#dateNaissance') === '1998-05-14', 'saisie conservée après erreur');
  await page.setInputFiles('#photo', []);
  await page.getByRole('button', { name: 'Enregistrer et continuer' }).click();
  await page.waitForURL(/etape=2&postuler=/); ok(true, 'étape 1 → 2 (postuler conservé)');
  // étape 2
  await page.check('input[name=niveau][value=JUNIOR]'); await page.check('input[name=typesContrat][value=CDI]');
  await page.fill('#pretentionSalariale', '130 000');
  await page.getByRole('button', { name: 'Enregistrer et continuer' }).click();
  await page.waitForURL(/etape=3/); ok(true, 'étape 2 → 3');
  // étape 3 : expérience
  await page.fill('#poste', 'Serveuse'); await page.fill('#etablissement', 'Maquis Chez Ambroise');
  await page.fill('#dateDebut', '2022-01'); await page.fill('#dateFin', '2021-06');
  await page.getByRole('button', { name: /Ajouter cette expérience/ }).click();
  await page.getByText('La fin doit être après le début.').waitFor(); ok(true, 'expérience : dates incohérentes refusées');
  await page.fill('#dateFin', '2024-03');
  await page.getByRole('button', { name: /Ajouter cette expérience/ }).click();
  await page.getByText('Expérience ajoutée.').waitFor();
  ok(await page.getByText('Serveuse · Maquis Chez Ambroise').isVisible(), 'expérience ajoutée à la liste');
  await page.getByRole('link', { name: /Continuer/ }).click(); await page.waitForURL(/etape=4/);
  await page.getByRole('link', { name: /Continuer/ }).click(); await page.waitForURL(/etape=5/);
  // étape 5
  await page.getByRole('button', { name: 'Enregistrer et continuer' }).click();
  await page.getByText('Indiquez au moins une langue.').waitFor(); ok(true, 'étape 5 : validation');
  await page.check('input[name=langues][value="Français"]'); await page.check('input[name=competences][value="Accueil client"]');
  await page.fill('input[name=autresCompetences]', 'Service traiteur, Accueil client');
  await page.getByRole('button', { name: 'Enregistrer et continuer' }).click(); await page.waitForURL(/etape=6/);
  // étape 6 : documents
  await page.selectOption('#type', 'CNI'); await page.setInputFiles('#fichier', FICHIERS + 'faux.pdf');
  await page.getByRole('button', { name: /Envoyer le document/ }).click();
  await page.getByText(/ne correspond pas à son format/).waitFor(); ok(true, 'faux PDF refusé');
  await page.setInputFiles('#fichier', FICHIERS + 'cv-test.pdf'); await page.getByRole('button', { name: /Envoyer le document/ }).click();
  await page.getByText(/Document envoyé/).waitFor();
  await page.selectOption('#type', 'CV'); await page.setInputFiles('#fichier', FICHIERS + 'cv-test.pdf');
  await page.getByRole('button', { name: /Envoyer le document/ }).click();
  await page.waitForFunction(() => document.querySelectorAll('a[aria-label^="Ouvrir"]').length === 2);
  ok(true, 'CNI et CV déposés');
  await page.screenshot({ path: CAPTURES + 'c-profil-docs-mariam.png', fullPage: true });
  const docMariam = await page.locator('a[aria-label^="Ouvrir"]').first().getAttribute('href');
  // supprimer puis remettre un document à contrôler
  ok(await page.locator('button[aria-label^="Supprimer"]').count() === 2, 'documents à contrôler supprimables');
  await page.getByRole('link', { name: /Revenir à l'offre/ }).click();
  await page.waitForURL(new RegExp('/candidat/postuler/' + offreId));
  ok(true, 'profil complet → retour à l\'offre');
  await page.fill('#message', 'Disponible dès lundi.'); await page.getByRole('button', { name: /Confirmer ma candidature/ }).click();
  await page.waitForURL(/candidatures\?envoyee=/); ok(true, 'candidature envoyée après complétion');
  // déjà postulé
  await page.goto(B + '/candidat/postuler/' + offreId); await page.waitForURL(/candidatures\?deja=/); ok(true, 'double candidature empêchée');

  // ── Sécurité des documents
  await ctx.clearCookies();
  await connexion(page, 'candidat@talenthotel.ci');
  ok((await page.request.get(B + docMariam)).status() === 403, "un autre candidat ne peut pas ouvrir le document (403)");
  await ctx.clearCookies();
  await connexion(page, 'employeur@talenthotel.ci');
  ok((await page.request.get(B + docMariam)).status() === 403, "un employeur ne peut pas ouvrir le document (403)");
  await ctx.clearCookies();
  await connexion(page, 'conseiller@talenthotel.ci');
  ok((await page.request.get(B + docMariam)).status() === 200, "l'agence peut ouvrir le document");
  await ctx.clearCookies();
  ok((await page.request.get(B + docMariam)).status() === 401, 'non connecté : 401');
  ok((await page.request.get(B + '/api/fichiers/../../.env')).status() >= 400, 'chemin ../ refusé');
  // agence notifiée
  const log = journalServeur();
  ok(/Nouvelle candidature/.test(log), 'e-mail simulé « Nouvelle candidature » envoyé à l\'agence');

  // ── Mobile
  const m = await browser.newContext({ ...devices['iPhone 13'] }); const mp = await m.newPage();
  await connexion(mp, 'candidat@talenthotel.ci');
  await mp.waitForLoadState('networkidle');
  for (const [p, f] of [['/candidat/tableau-de-bord', 'm-c-tableau'], ['/candidat/profil?etape=2', 'm-c-profil'], ['/candidat/candidatures', 'm-c-candidatures']]) {
    await mp.goto(B + p); await mp.waitForLoadState('networkidle');
    ok(!(await mp.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)), 'mobile sans défilement horizontal ' + p);
    await mp.screenshot({ path: CAPTURES + '' + f + '.png', fullPage: true });
  }
  expect(errs, 'erreurs JavaScript dans les pages').toEqual([]);
});
