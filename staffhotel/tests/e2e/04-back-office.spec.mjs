// Back-office : « Accorder », pipeline, placements, rôles
import { test, expect, devices } from "@playwright/test";
import { B, CAPTURES, aller, carteProp, connexion, idCandidat, idDemande, ok, reinitialiser, sql } from "./outils.mjs";

test("Back-office : « Accorder », pipeline, placements, rôles", async ({ browser }) => {
  reinitialiser();

  const errs = [];
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push(e.message));
  const emp = await (await browser.newContext({ viewport: { width: 1366, height: 900 } })).newPage();

  // ── Tableau de bord
  await connexion(page, 'admin@talenthotel.ci');
  ok(page.url().endsWith('/admin/tableau-de-bord'), 'admin → tableau de bord');
  ok(await page.getByText('Candidats inscrits').isVisible() && await page.getByText('Commissions du mois').isVisible(), 'indicateurs affichés');
  ok(await page.getByRole('region', { name: 'Demande reçue' }).isVisible(), 'aperçu du pipeline');
  ok(await page.getByText('Restaurant Chez Tantie Bintou').first().isVisible(), 'à traiter : employeur à valider');
  await page.screenshot({ path: CAPTURES + 'a-tableau.png', fullPage: true });

  // ── CRITÈRE D'ACCEPTATION : « Accorder »
  const dCuis = idDemande('Cuisinier(ère) cuisine ivoirienne et internationale');
  await connexion(emp, 'employeur@talenthotel.ci'); await aller(emp, '/employeur/candidats-proposes');
  ok(!(await emp.content()).includes('Diabaté'), 'avant accord : Hôtel Lagune ne voit pas les coordonnées de Mohamed');
  await aller(page, `/admin/demandes/${dCuis}`);
  ok(await carteProp(page, 'Mohamed Diabaté').getByText('Proposé', { exact: true }).isVisible(), 'proposition Mohamed au statut « Proposé »');
  await carteProp(page, 'Mohamed Diabaté').getByRole('button', { name: /Accorder les coordonnées/ }).click();
  await carteProp(page, 'Mohamed Diabaté').getByText(/Accordé par/).waitFor();
  const propMC = sql(`select statut || '|' || (accorde_at is not null) from propositions where demande_id='${dCuis}' and candidat_id='${idCandidat('Mohamed')}'`);
  ok(propMC === 'ACCORDE|true', 'proposition → ACCORDE avec date d\'accord');
  await aller(emp, '/employeur/candidats-proposes');
  const carteE = emp.locator('article', { hasText: 'Mohamed Diabaté' });
  ok(await carteE.getByText('+225 05 55 10 13 17').isVisible(), 'APRÈS accord : Hôtel Lagune voit le nom complet et le téléphone');
  await connexion(emp, 'delicesdafrique@traiteur.ci'); await aller(emp, '/employeur/candidats-proposes');
  const htmlT = await emp.content();
  ok(htmlT.includes('Mohamed D.') && !htmlT.includes('Diabaté') && !htmlT.includes('0555101317'), 'sur SA proposition, le Traiteur ne voit toujours PAS les coordonnées (accord limité à une proposition)');
  ok(sql(`select count(*) from notifications n join employeurs e on e.user_id=n.user_id where e.nom_etablissement='Hôtel Lagune Plateau' and n.type='COORDONNEES_ACCORDEES' and n.contenu like '%Mohamed%'`) === '1', 'employeur notifié de l\'accord');

  // ── Parcours complet sur une demande reçue
  const dFdc = idDemande('Femmes de chambre (renfort saison)');
  await aller(page, `/admin/demandes/${dFdc}`);
  await page.locator('select[name=statut]').selectOption('VALIDEE');
  await page.locator('input[name=commentaire]').fill('Besoin confirmé par téléphone');
  await page.getByRole('button', { name: 'Changer le statut' }).click();
  await page.getByText('Statut mis à jour.').waitFor();
  ok(sql(`select count(*) from historique_statuts h join users u on u.id=h.auteur_id where demande_id='${dFdc}' and nouveau_statut='VALIDEE' and u.email='admin@talenthotel.ci' and commentaire='Besoin confirmé par téléphone'`) === '1', 'statut changé : horodaté, attribué, commentaire interne');
  ok(sql(`select conseiller_id is not null from demandes_personnel where id='${dFdc}'`) === 't', 'conseiller assigné automatiquement');
  await page.getByRole('button', { name: /Publier sur \/offres/ }).click();
  await page.getByText('Publiée sur /offres').waitFor();
  const pub = await (await emp.request.get(B + '/offres')).text();
  ok(pub.includes('Femmes de chambre (renfort saison)'), 'offre publiée visible sur /offres');
  await page.getByText('+ Ajouter un candidat').click();
  const optSylvie = await page.locator('select[name=candidatId] option', { hasText: 'Sylvie Bamba' }).getAttribute('value');
  await page.locator('select[name=candidatId]').selectOption(optSylvie);
  await page.getByRole('button', { name: 'Présélectionner' }).click();
  await carteProp(page, 'Sylvie Bamba').waitFor();
  ok(sql(`select statut from demandes_personnel where id='${dFdc}'`) === 'RECHERCHE_EN_COURS', 'demande → RECHERCHE_EN_COURS');
  await connexion(emp, 'employeur@talenthotel.ci'); await aller(emp, '/employeur/candidats-proposes');
  ok(!(await emp.content()).includes('Sylvie'), 'présélection interne invisible pour l\'employeur');
  await carteProp(page, 'Sylvie Bamba').getByRole('button', { name: /Proposer à l'employeur/ }).click();
  await carteProp(page, 'Sylvie Bamba').getByRole('button', { name: /Accorder/ }).waitFor();
  await aller(emp, '/employeur/candidats-proposes');
  const htmlS = await emp.content();
  ok(htmlS.includes('Sylvie B.') && !htmlS.includes('Bamba'), 'proposée : visible, coordonnées masquées');
  ok(sql(`select statut from demandes_personnel where id='${dFdc}'`) === 'CANDIDATS_PROPOSES', 'demande → CANDIDATS_PROPOSES');
  ok(!(await carteProp(page, 'Sylvie Bamba').getByText('Confirmer le placement…').count()), 'placement impossible sans accord');
  await carteProp(page, 'Sylvie Bamba').getByRole('button', { name: /Accorder/ }).click();
  await carteProp(page, 'Sylvie Bamba').getByText('Confirmer le placement…').click();
  await carteProp(page, 'Sylvie Bamba').locator('input[name=salaireConvenu]').fill('110 000');
  await carteProp(page, 'Sylvie Bamba').getByRole('button', { name: 'Confirmer le placement', exact: true }).click();
  await carteProp(page, 'Sylvie Bamba').getByText(/Placé\(e\)/).waitFor();
  const fac = sql(`select f.montant || '|' || f.statut || '|' || f.numero from factures f join placements pl on pl.id=f.placement_id join propositions p on p.id=pl.proposition_id where p.demande_id='${dFdc}'`);
  ok(fac === '55000|A_PAYER|FAC-2026-0001', 'placement confirmé : facture 50 % du salaire (' + fac + ')');
  ok(sql(`select statut from demandes_personnel where id='${dFdc}'`) === 'CANDIDATS_PROPOSES', 'demande de 3 postes : reste ouverte après 1 placement');
  ok(sql(`select count(*) from historique_statuts where demande_id='${dFdc}' and commentaire like '%1/3 poste(s) pourvu(s)%'`) === '1', 'avancement 1/3 tracé dans l\'historique');
  // Demande d'un seul poste : Mohamed (accordé plus haut) → la demande passe en Placement confirmé
  await aller(page, `/admin/demandes/${dCuis}`);
  await carteProp(page, 'Mohamed Diabaté').getByText('Confirmer le placement…').click();
  await carteProp(page, 'Mohamed Diabaté').getByRole('button', { name: 'Confirmer le placement', exact: true }).click();
  await carteProp(page, 'Mohamed Diabaté').getByText(/Placé\(e\)/).waitFor();
  ok(sql(`select statut from demandes_personnel where id='${dCuis}'`) === 'PLACEMENT_CONFIRME', 'demande d\'1 poste → PLACEMENT_CONFIRME');
  ok(sql(`select montant from factures f join placements pl on pl.id=f.placement_id join propositions p on p.id=pl.proposition_id where p.demande_id='${dCuis}'`) === '100000', 'facture = 50 % de 200 000 FCFA');
  await carteProp(page, 'Seydou Soro').getByText('Confirmer le placement…').click();
  await carteProp(page, 'Seydou Soro').getByRole('button', { name: 'Confirmer le placement', exact: true }).click();
  await carteProp(page, 'Seydou Soro').getByText(/sont déjà pourvus/).waitFor(); ok(true, 'placement refusé au-delà du nombre de postes');
  await aller(page, `/admin/demandes/${dFdc}`);
  ok(sql(`select count(*) from notifications n where n.user_id='${idCandidat('Sylvie')}' and n.type='PLACEMENT_CONFIRME'`) === '1', 'candidate notifiée du placement');
  await page.screenshot({ path: CAPTURES + 'a-demande.png', fullPage: true });

  // ── Candidature spontanée
  const dSafran = idDemande('Serveur(se)');
  await aller(page, `/admin/demandes/${dSafran}`);
  const ligneAwa = page.locator('li', { hasText: 'Awa Koné' }).filter({ has: page.getByRole('button', { name: /Présélectionner/ }) });
  await ligneAwa.getByRole('button', { name: /Présélectionner/ }).click();
  await carteProp(page, 'Awa Koné').waitFor();
  ok(sql(`select c.statut || '|' || (p.id is not null) from candidatures c left join propositions p on p.candidature_id=c.id where c.demande_id='${dSafran}' and c.candidat_id='${idCandidat('Awa')}'`) === 'PRESELECTIONNEE|true', 'candidature spontanée → proposition liée');

  // ── Kanban et suivi des placements
  await aller(page, '/admin/placements');
  ok(await page.locator('section[aria-label]').count() === 11, 'kanban : 11 colonnes du pipeline');
  await page.getByRole('button', { name: 'Avancer Barmaid (Lounge L\'Escale)' }).click();
  await page.waitForTimeout(800); await page.waitForLoadState('networkidle');
  ok(sql(`select statut from demandes_personnel where intitule='Barmaid'`) === 'RECHERCHE_EN_COURS', 'carte avancée dans le kanban');
  ok(sql(`select count(*) from historique_statuts h where h.demande_id='${idDemande('Barmaid')}' and h.commentaire='Déplacé depuis le kanban'`) === '1', 'déplacement kanban tracé');
  await page.screenshot({ path: CAPTURES + 'a-kanban.png', fullPage: true });
  const ligneEstelle = page.locator('li', { hasText: 'Estelle Brou' });
  await ligneEstelle.getByRole('button', { name: 'A pris son poste' }).click();
  await ligneEstelle.getByRole('button', { name: 'Essai concluant' }).waitFor();
  ok(sql(`select statut from demandes_personnel where intitule='Réceptionniste de nuit'`) === 'PERIODE_ESSAI', 'prise de poste → demande en PERIODE_ESSAI');

  // ── Vérification d'un candidat
  const mo = idCandidat('Mohamed');
  await aller(page, `/admin/candidats/${mo}`);
  ok(await page.getByText('200 000 FCFA/mois').isVisible(), "l'agence voit les prétentions salariales");
  await page.locator('input[name=statut][value=VERIFIE]').check(); await page.getByRole('button', { name: 'Mettre à jour' }).click();
  await page.getByText(/Validez d'abord une pièce d'identité/).waitFor(); ok(true, 'badge Vérifié refusé tant que les documents ne sont pas contrôlés');
  for (let i = 0; i < 2; i++) {
    await page.getByText('Contrôler ce document').first().click();
    await page.getByRole('button', { name: 'Enregistrer le contrôle' }).first().click();
    await page.getByText('Document validé.').first().waitFor();
    await aller(page, `/admin/candidats/${mo}`);
  }
  ok(sql(`select count(*) from documents where candidat_id='${mo}' and statut_controle='VALIDE'`) === '2', 'CNI et CV validés');
  await page.locator('input[name=statut][value=VERIFIE]').check(); await page.getByRole('button', { name: 'Mettre à jour' }).click();
  await page.getByText('Statut de vérification mis à jour.').waitFor();
  ok(sql(`select statut_verification || '|' || (verifie_par_id is not null) from candidats where user_id='${mo}'`) === 'VERIFIE|true', 'profil vérifié (date + conseiller)');
  ok(sql(`select count(*) from notifications where user_id='${mo}' and type='PROFIL_VERIFIE'`) === '1', 'candidat notifié');
  await page.locator('textarea[name=contenu]').fill('NOTE-SECRETE : très bon essai en cuisine, à proposer en priorité.');
  await page.getByRole('button', { name: 'Ajouter la note' }).click(); await page.getByText('NOTE-SECRETE').first().waitFor();
  ok(true, 'note interne ajoutée');

  // ── Validation des employeurs
  await aller(page, '/admin/employeurs?statut=EN_ATTENTE');
  const tantie = page.locator('li', { hasText: 'Restaurant Chez Tantie Bintou' });
  await tantie.locator('input[name=tauxCommission]').fill('40'); await tantie.getByRole('button', { name: 'Valider le compte' }).click();
  await tantie.waitFor({ state: 'detached' });
  ok(sql(`select statut_validation || '|' || taux_commission from employeurs where nom_etablissement='Restaurant Chez Tantie Bintou'`) === 'VALIDE|40.00', 'employeur validé avec taux de commission');
  const prestige = page.locator('li', { hasText: 'Événements Prestige CI' });
  await prestige.getByText('Refuser…').click(); await prestige.getByRole('button', { name: 'Confirmer le refus' }).click();
  await prestige.getByText(/Indiquez le motif/).waitFor();
  await prestige.locator('textarea[name=motif]').fill('RCCM introuvable, merci de nous le transmettre.'); await prestige.getByRole('button', { name: 'Confirmer le refus' }).click();
  await page.waitForTimeout(800);
  ok(sql(`select statut_validation from employeurs where nom_etablissement='Événements Prestige CI'`) === 'REFUSE', 'employeur refusé avec motif');
  await connexion(emp, 'cheztantie@resto.ci'); await aller(emp, '/employeur/nouvelle-demande');
  ok(await emp.locator('#intitule').count() === 1, 'employeur validé : peut publier une demande');
  await connexion(emp, 'prestige@events.ci');
  ok(await emp.getByRole('alert').getByText(/RCCM introuvable/).isVisible(), 'employeur refusé : voit le motif');

  // ── Facturation
  await aller(page, '/admin/facturation?statut=A_PAYER');
  const premiere = page.locator('main li').first();
  const numero = (await premiere.locator('p.font-semibold').innerText()).split(' · ')[0];
  await premiere.getByText('Enregistrer le paiement…').click();
  await premiere.getByRole('button', { name: 'Marquer payée' }).click();
  await premiere.getByText('Choisissez le moyen de paiement.').waitFor(); ok(true, 'paiement : moyen obligatoire');
  await premiere.locator('select[name=moyenPaiement]').selectOption('WAVE'); await premiere.locator('input[name=referencePaiement]').fill('WAVE-7731');
  await premiere.getByRole('button', { name: 'Marquer payée' }).click(); await page.locator("main li", { hasText: numero }).waitFor({ state: "detached" });
  ok(sql(`select statut || '|' || moyen_paiement || '|' || reference_paiement from factures where numero='${numero}'`) === 'PAYEE|WAVE|WAVE-7731', `facture ${numero} payée par Wave`);

  // ── Utilisateurs : création, suspension immédiate
  await aller(page, '/admin/utilisateurs');
  await page.fill('input[name=prenom]', 'Fabrice'); await page.fill('input[name=nom]', 'Koua'); await page.fill('input[name=email]', 'fabrice@talenthotel.ci');
  await page.fill('input[name=telephone]', '0704040404'); await page.fill('input[name=motDePasse]', 'Conseil2026');
  await page.getByRole('button', { name: 'Créer le compte' }).click(); await page.getByText(/Compte conseiller créé/).waitFor();
  const c2 = await (await browser.newContext()).newPage();
  await connexion(c2, 'fabrice@talenthotel.ci', 'Conseil2026');
  ok(c2.url().endsWith('/admin/tableau-de-bord'), 'nouveau conseiller connecté');
  ok(!(await c2.getByRole('link', { name: 'Facturation' }).count()) && !(await c2.getByRole('link', { name: /Utilisateurs/ }).count()), 'conseiller : pas de menu Facturation / Utilisateurs');
  for (const p of ['/admin/facturation', '/admin/utilisateurs', '/admin/journal']) {
    await aller(c2, p); ok(c2.url().endsWith('/admin/tableau-de-bord'), `conseiller redirigé depuis ${p}`);
  }
  await aller(c2, '/admin/employeurs');
  ok(!(await c2.getByRole('button', { name: 'Valider le compte' }).count()), 'conseiller : ne peut pas valider un employeur');
  // suspension prise en compte immédiatement
  const cand = await (await browser.newContext()).newPage();
  await connexion(cand, 'lassina.sanogo@exemple.ci');
  ok(cand.url().includes('/candidat/'), 'Lassina connecté');
  await aller(page, '/admin/utilisateurs?q=Sanogo');
  await page.locator('tr', { hasText: 'Lassina Sanogo' }).getByRole('button', { name: 'Suspendre' }).click();
  await page.locator('tr', { hasText: 'Lassina Sanogo' }).getByRole('button', { name: 'Réactiver' }).waitFor();
  await aller(cand, '/candidat/profil');
  ok(cand.url().includes('/connexion'), 'compte suspendu : session coupée immédiatement');
  await cand.fill('#identifiant', 'lassina.sanogo@exemple.ci'); await cand.fill('#motDePasse', 'Demo2025!');
  await cand.getByRole('button', { name: 'Se connecter' }).click(); await cand.getByText(/suspendu/).waitFor(); ok(true, 'compte suspendu : reconnexion refusée');

  // ── Journal
  await aller(page, '/admin/journal');
  ok(await page.getByText('Coordonnées accordées').first().isVisible() && await page.getByText('Facture payée').first().isVisible(), 'journal : actions tracées');

  // ── Confidentialité des notes et des prétentions côté candidat/employeur
  await connexion(cand, 'candidat@talenthotel.ci');
  let fuite = false;
  for (const p of ['/candidat/tableau-de-bord', '/candidat/candidatures', '/candidat/profil']) { await aller(cand, p); if ((await cand.content()).includes('NOTE-SECRETE')) fuite = true; }
  await connexion(emp, 'employeur@talenthotel.ci');
  for (const p of ['/employeur/candidats-proposes', `/employeur/demandes/${dCuis}`]) { await aller(emp, p); const h = await emp.content(); if (h.includes('NOTE-SECRETE') || h.includes('200000') || h.includes('200 000 FCFA/mois')) fuite = true; }
  ok(!fuite, 'notes internes et prétentions jamais visibles hors agence');
  // accès direct au back-office refusé
  await aller(emp, '/admin/candidats'); ok(emp.url().includes('/employeur/'), 'employeur redirigé hors /admin');

  // ── Mobile
  const m = await browser.newContext({ ...devices['iPhone 13'] }); const mp = await m.newPage();
  await connexion(mp, 'admin@talenthotel.ci');
  for (const [p, f] of [['/admin/tableau-de-bord', 'm-a-tableau'], [`/admin/demandes/${dCuis}`, 'm-a-demande'], ['/admin/candidats', 'm-a-candidats']]) {
    await aller(mp, p);
    ok(!(await mp.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)), 'mobile sans défilement horizontal ' + p);
    await mp.screenshot({ path: CAPTURES + '' + f + '.png', fullPage: true });
  }
  expect(errs, 'erreurs JavaScript dans les pages').toEqual([]);
});
