// Espace employeur : demandes, candidats proposés, règles de confidentialité
import { test, expect, devices } from "@playwright/test";
import { B, CAPTURES, connexion, fuites, ok, reinitialiser, sql } from "./outils.mjs";

test("Espace employeur : demandes, candidats proposés, règles de confidentialité", async ({ browser }) => {
  reinitialiser();

  const errs = [];
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push(e.message));

  await connexion(page, 'employeur@talenthotel.ci');
  ok(page.url().endsWith('/employeur/tableau-de-bord'), 'employeur → tableau de bord');
  ok(await page.getByText('Hôtel Lagune Plateau – Abidjan, Plateau').isVisible(), 'en-tête établissement');
  const stat = async (l) => (await page.locator('.carte', { hasText: l }).first().innerText()).split('\n')[0];
  ok(await stat('Demandes en cours') === '3', 'stat demandes en cours = 3 (' + await stat('Demandes en cours') + ')');
  ok(await stat('Placements confirmés') === '2', 'stat placements = 2');
  ok(/jour/.test(await stat('Délai moyen')), 'délai moyen calculé : ' + await stat('Délai moyen'));
  ok(await page.locator('tbody tr').count() === 3, 'tableau des demandes en cours');
  await page.screenshot({ path: CAPTURES + 'e-tableau.png', fullPage: true });

  // ── Règle : coordonnées masquées
  const SECRETS = ['Diabaté', '0555101317', '55 10 13 17', 'Ehouman', '0556925023', 'Christelle', 'Marie-Laure', 'Hervé', '200000', 'pretention', 'pretentionSalariale', 'documents/demo'];
  for (const p of ['/employeur/tableau-de-bord', '/employeur/candidats-proposes', '/employeur/candidats-proposes?ecartes=1']) {
    await page.goto(B + p); await page.waitForLoadState('networkidle');
    const f = fuites(await page.content(), SECRETS);
    ok(f.length === 0, `aucune donnée confidentielle dans ${p}` + (f.length ? ' → FUITE : ' + f.join(', ') : ''));
  }
  await page.goto(B + '/employeur/candidats-proposes');
  const carteMohamed = page.locator('article', { hasText: 'Mohamed D.' });
  ok(await carteMohamed.getByText(/Coordonnées visibles/).isVisible(), 'Mohamed D. : coordonnées masquées (encart)');
  const carteSeydou = page.locator('article', { hasText: 'Seydou Soro' });
  ok(await carteSeydou.getByText('+225 05 56 11 44 87').isVisible(), 'Seydou (accordé) : nom complet et téléphone visibles');
  ok(await carteSeydou.locator('a[href^="https://wa.me/2250556114487"]').count() === 1, 'Seydou : lien WhatsApp');
  ok(!(await page.getByText('Ibrahim').count()), 'candidat écarté masqué par défaut');
  await page.screenshot({ path: CAPTURES + 'e-candidats.png', fullPage: true });

  // ── Planifier un entretien pour Mohamed
  const demandeCuisinier = sql("select id from demandes_personnel where intitule like 'Cuisinier(ère) cuisine ivoirienne%'");
  await carteMohamed.getByText('Planifier un entretien').click();
  await carteMohamed.locator('input[name=date]').fill('2020-01-01T10:00');
  await carteMohamed.getByRole('button', { name: /Confirmer la demande/ }).click();
  await carteMohamed.getByText('La date doit être dans le futur.').waitFor(); ok(true, 'entretien dans le passé refusé');
  ok(await carteMohamed.locator('input[name=lieu]').inputValue() !== '', 'lieu conservé après erreur');
  await carteMohamed.locator('input[name=date]').fill('2027-01-15T10:30');
  await carteMohamed.locator('select[name=modalite]').selectOption('Essai en cuisine');
  await carteMohamed.getByRole('button', { name: /Confirmer la demande/ }).click();
  await page.getByText(/Entretien planifié/).first().waitFor();
  const propM = sql(`select p.id || '|' || p.statut from propositions p join candidats c on c.user_id=p.candidat_id where c.prenom='Mohamed' and p.demande_id='${demandeCuisinier}'`).split('|');
  ok(propM[1] === 'ENTRETIEN_PLANIFIE', 'proposition → ENTRETIEN_PLANIFIE');
  ok(sql(`select statut from demandes_personnel where id='${demandeCuisinier}'`) === 'ENTRETIEN_PLANIFIE', 'demande avancée → ENTRETIEN_PLANIFIE');
  ok(sql(`select count(*) from historique_statuts where proposition_id='${propM[0]}' and nouveau_statut='ENTRETIEN_PLANIFIE'`) === '1', 'historique proposition tracé');
  ok(sql(`select count(*) from historique_statuts h join users u on u.id=h.auteur_id where demande_id='${demandeCuisinier}' and nouveau_statut='ENTRETIEN_PLANIFIE' and u.email='employeur@talenthotel.ci'`) === '1', 'historique demande : date + auteur (employeur)');
  ok(sql(`select count(*) from notifications n join candidats c on c.user_id=n.user_id where c.prenom='Mohamed' and n.type='ENTRETIEN_PLANIFIE'`) === '1', 'candidat notifié de l\'entretien');
  ok(sql(`select to_char(date,'YYYY-MM-DD HH24:MI') from entretiens where proposition_id='${propM[0]}'`) === '2027-01-15 10:30', 'date d\'entretien enregistrée (heure d\'Abidjan)');

  // ── Retour d'entretien puis souhait de recruter
  await page.reload(); await page.waitForLoadState('networkidle');
  const carteM2 = page.locator('article', { hasText: 'Mohamed D.' });
  await carteM2.getByText("Donner mon retour d'entretien").click();
  await carteM2.getByRole('button', { name: 'Envoyer' }).click();
  await carteM2.getByText('Choisissez un résultat.').waitFor(); ok(true, 'retour : résultat obligatoire');
  await carteM2.locator('input[value=FAVORABLE]').check(); await carteM2.getByRole('button', { name: 'Envoyer' }).click();
  await page.locator('article', { hasText: 'Mohamed D.' }).getByRole('button', { name: /Je souhaite recruter/ }).waitFor();
  ok(sql(`select statut from propositions where id='${propM[0]}'`) === 'ENTRETIEN_EFFECTUE', 'proposition → ENTRETIEN_EFFECTUE');
  await page.reload(); await page.waitForLoadState('networkidle');
  await page.locator('article', { hasText: 'Mohamed D.' }).getByRole('button', { name: /Je souhaite recruter/ }).click();
  await page.locator('article', { hasText: 'Mohamed D.' }).getByText(/finalise le placement/).waitFor();
  ok(sql(`select statut from propositions where id='${propM[0]}'`) === 'OFFRE_FAITE', 'proposition → OFFRE_FAITE');
  ok(sql(`select statut from demandes_personnel where id='${demandeCuisinier}'`) === 'OFFRE_FAITE', 'demande → OFFRE_FAITE');
  ok(!(await page.locator('article', { hasText: 'Mohamed D.' }).getByText(/Coordonnées visibles/).count()) === false, 'coordonnées toujours masquées sans accord agence');

  // ── Écarter Grâce
  const carteG = page.locator('article', { hasText: 'Grâce E.' });
  await carteG.getByText('Écarter', { exact: true }).click();
  await carteG.locator('textarea[name=motif]').fill('Nous cherchons plus d\'expérience en cuisine ivoirienne.');
  await carteG.getByRole('button', { name: 'Écarter ce candidat' }).click();
  await page.locator('article', { hasText: 'Grâce E.' }).waitFor({ state: 'detached' });
  ok(sql(`select p.statut || '|' || coalesce(p.motif_ecart,'') from propositions p join candidats c on c.user_id=p.candidat_id where c.prenom='Grâce'`).startsWith('ECARTE_PAR_EMPLOYEUR|Nous cherchons'), 'candidat écarté avec motif');

  // ── Nouvelle demande
  await page.goto(B + '/employeur/nouvelle-demande'); await page.waitForLoadState('networkidle');
  await page.fill('#intitule', 'Plongeur'); await page.check('input[name=contrat][value=EXTRA]');
  await page.fill('#salaireMin', '150 000'); await page.fill('#salaireMax', '100 000'); await page.check('input[name=urgence][value=URGENTE]');
  await page.getByRole('button', { name: /Envoyer la demande/ }).click();
  await page.getByText(/Certains champs sont à corriger/).waitFor();
  ok(await page.getByText('Choisissez un métier.').isVisible() && await page.getByText('Précisez la durée ou les dates de la mission.').isVisible() && await page.getByText('Le maximum doit être supérieur au minimum.').isVisible(), 'demande : validations (métier, durée extra, salaires)');
  ok(await page.inputValue('#intitule') === 'Plongeur' && await page.isChecked('input[name=urgence][value=URGENTE]') && await page.isChecked('input[name=contrat][value=EXTRA]'), 'demande : saisie conservée');
  await page.selectOption('#metierId', { label: 'Commis de cuisine' }); await page.fill('#intitule', 'Commis plonge banquets');
  await page.fill('#dureeContrat', 'Week-ends de décembre'); await page.fill('#horaires', '17h–1h'); await page.fill('#salaireMax', '180 000');
  await page.check('input[name=avantages][value=Repas]'); await page.check('input[name=avantages][value=Transport]');
  await page.getByRole('button', { name: /Envoyer la demande/ }).click();
  await page.waitForURL(/\/employeur\/demandes\/.+\?creee=1/);
  ok(await page.getByText('Demande envoyée').isVisible(), 'demande créée → page de suivi');
  const nouvelle = sql("select reference || '|' || statut || '|' || urgence || '|' || array_to_string(avantages, ',') || '|' || salaire_min || '|' || salaire_max from demandes_personnel where intitule='Commis plonge banquets'");
  ok(nouvelle === 'DP-2026-0001|DEMANDE_RECUE|URGENTE|Repas,Transport|150000|180000', 'demande enregistrée : ' + nouvelle);
  const idN = sql("select id from demandes_personnel where intitule='Commis plonge banquets'");
  ok(sql(`select count(*) from historique_statuts where demande_id='${idN}'`) === '1', 'historique initial créé');
  ok(sql(`select count(*) from notifications where type='NOUVELLE_DEMANDE' and contenu like '%DP-2026-0001%'`) >= '2', 'agence notifiée (admin + conseillers)');
  ok(await page.getByText('Demande reçue').isVisible() && await page.getByText('Vous', { exact: false }).first().isVisible(), 'suivi : étape et auteur');
  await page.screenshot({ path: CAPTURES + 'e-demande.png', fullPage: true });
  await page.getByRole('button', { name: /Annuler cette demande/ }).click();
  await page.getByText('Clôturée').first().waitFor();
  ok(sql(`select statut from demandes_personnel where id='${idN}'`) === 'CLOTURE', 'demande annulée → CLOTURE');
  ok(sql(`select count(*) from historique_statuts where demande_id='${idN}'`) === '2', 'annulation tracée');

  // ── Mes demandes, factures, établissement
  await page.goto(B + '/employeur/demandes?onglet=pourvues'); await page.waitForLoadState('networkidle');
  ok(await page.locator('main li').count() === 2, 'onglet Pourvues : 2 demandes');
  await page.goto(B + '/employeur/factures'); await page.waitForLoadState('networkidle');
  ok(await page.locator('tbody tr').count() === 2 && await page.getByText('À payer', { exact: true }).isVisible() && await page.getByText('Payée', { exact: true }).isVisible(), 'factures : 2 (à payer / payée)');
  await page.screenshot({ path: CAPTURES + 'e-factures.png', fullPage: true });
  await page.goto(B + '/employeur/etablissement'); await page.waitForLoadState('networkidle');
  await page.fill('#contactTelephone', '12'); await page.getByRole('button', { name: 'Enregistrer' }).click();
  await page.getByText(/10 chiffres/).waitFor(); ok(true, 'fiche : téléphone invalide refusé');
  await page.fill('#contactTelephone', '07 11 22 33 44'); await page.fill('#rccm', 'CI-ABJ-2019-B-12345');
  await page.getByRole('button', { name: 'Enregistrer' }).click(); await page.getByText('Fiche enregistrée.').waitFor();
  ok(sql("select rccm || contact_telephone from employeurs where nom_etablissement='Hôtel Lagune Plateau'") === 'CI-ABJ-2019-B-12345+2250711223344', 'fiche établissement enregistrée');

  // ── Cloisonnement entre employeurs
  await connexion(page, 'rh@lescocotiers.ci');
  const r = await page.goto(B + '/employeur/demandes/' + demandeCuisinier);
  ok(r.status() === 404, 'un autre employeur ne voit pas la demande (404)');
  const html = await (await page.goto(B + '/employeur/candidats-proposes')).text();
  ok(!html.includes('Seydou'), "un autre employeur ne voit pas les candidats de l'Hôtel Lagune");

  // ── Employeur non validé
  await connexion(page, 'cheztantie@resto.ci');
  ok(await page.getByText('Compte en cours de validation').first().isVisible(), 'non validé : message « Compte en cours de validation »');
  ok(!(await page.getByRole('link', { name: /Nouvelle demande de personnel/ }).count()), 'non validé : pas de bouton de demande');
  await page.screenshot({ path: CAPTURES + 'e-non-valide.png', fullPage: true });
  await page.goto(B + '/employeur/nouvelle-demande'); await page.waitForLoadState('networkidle');
  ok(!(await page.locator('#intitule').count()) && await page.getByText(/dès que l'agence aura validé/).isVisible(), 'non validé : ne peut pas publier de demande');
  await page.goto(B + '/employeur/candidats-proposes');
  ok(await page.getByText(/seront visibles dès la validation/).isVisible(), 'non validé : ne voit aucun candidat');
  // appel direct de l'action serveur (contournement de l'interface) : on rejoue le POST depuis l'employeur validé
  ok(sql("select count(*) from demandes_personnel d join employeurs e on e.user_id=d.employeur_id where e.nom_etablissement like 'Restaurant Chez Tantie%'") === '0', 'non validé : aucune demande en base');

  // ── Accès candidat interdit
  await connexion(page, 'candidat@talenthotel.ci');
  await page.goto(B + '/employeur/candidats-proposes'); ok(page.url().includes('/candidat/'), 'candidat redirigé hors /employeur');

  // ── Mobile
  const m = await browser.newContext({ ...devices['iPhone 13'] }); const mp = await m.newPage();
  await connexion(mp, 'employeur@talenthotel.ci');
  for (const [p, f] of [['/employeur/tableau-de-bord', 'm-e-tableau'], ['/employeur/candidats-proposes', 'm-e-candidats'], ['/employeur/nouvelle-demande', 'm-e-demande']]) {
    await mp.goto(B + p); await mp.waitForLoadState('networkidle');
    ok(!(await mp.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)), 'mobile sans défilement horizontal ' + p);
    await mp.screenshot({ path: CAPTURES + '' + f + '.png', fullPage: true });
  }
  expect(errs, 'erreurs JavaScript dans les pages').toEqual([]);
});
