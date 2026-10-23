# Voomnet Formation — Institut d'Excellence Hôtellerie & Restauration

Site web officiel de **Voomnet Formation**, centre de formation dédié aux métiers de l'hôtellerie, de la restauration, de la réception et des langues professionnelles. Le site présente les formations et leurs tarifs, collecte les candidatures, permet la prise de rendez-vous connectée à Microsoft Bookings et expose un tableau de bord administrateur sécurisé.

Ce projet a été construit avec [Lovable](https://lovable.dev).

---

## Stack technique

- **Framework** : TanStack Start v1 (React 19 + Vite 8)
- **Styling** : Tailwind CSS v4 + shadcn/ui (Radix)
- **Authentification & rôles** : Lovable Cloud
- **Données métier** : base Neon (candidatures et rendez-vous)
- **Agenda & e-mails** : API Microsoft Graph (Bookings + envoi de messages)
- **Documents** : `pdf-lib` pour les récapitulatifs PDF A4
- **Langues** : système i18n maison avec détection géographique (10 langues dont arabe/ourdou RTL)
- **Déploiement** : Lovable Publish (edge Cloudflare) et Vercel (même base Neon)

---

## Démarrage local

```sh
git clone <this-repository-url>
cd <repository-name>
bun install
bun run dev
```

Le serveur de développement démarre sur `http://localhost:8080`.

| Commande | Rôle |
| --- | --- |
| `bun run dev` | Serveur de développement |
| `bun run build` | Build de production |
| `bun run preview` | Prévisualisation du build |
| `bun run lint` / `bun run format` | ESLint / Prettier |
| `bunx vitest run` | Tests unitaires |

---

## Architecture des données

| Service | Ce qui y vit | Accès |
| --- | --- | --- |
| **Lovable Cloud** | Comptes du tableau de bord, rôles (`user_roles`, `profiles`) | Client généré `src/integrations/supabase/*` |
| **Neon** | Tables `candidatures`, `rendez_vous` et `candidatures_formateurs` | `src/lib/neon.server.ts` |
| **Microsoft 365 Graph** | Calendrier Bookings, envoi des e-mails | Application Entra ID « Site VOOMNET Formation » |

`neonSql()` choisit automatiquement la voie d'accès : passerelle connecteur Lovable
(`LOVABLE_API_KEY` + `NEON_API_KEY`) dans l'environnement Lovable, sinon driver Neon direct
via `DATABASE_URL` sur Vercel. Le tableau de bord `/admin` lit et met donc à jour Neon,
Lovable Cloud ne servant qu'à la connexion et aux rôles.

---

## Structure du projet

### Racine

| Fichier | Description |
| --- | --- |
| `package.json` | Dépendances et scripts du projet |
| `bun.lock` / `bunfig.toml` | Lockfile et configuration Bun |
| `vite.config.ts` | Configuration Vite / TanStack Start |
| `tsconfig.json`, `eslint.config.js`, `components.json` | TypeScript, ESLint, shadcn/ui |
| `.prettierrc` / `.prettierignore` | Configuration Prettier |
| `.env` | Variables d'environnement |
| `roadmap.md` | Suivi des tâches du projet |
| `AGENTS.md` | Règles techniques permanentes pour les agents Lovable |

### Application principale (`src/`)

| Fichier | Description |
| --- | --- |
| `src/start.ts` | Point d'entrée TanStack Start (middleware, SSR) |
| `src/server.ts` | Configuration serveur / Nitro |
| `src/router.tsx` | Création du routeur TanStack |
| `src/routeTree.gen.ts` | Arbre de routes généré automatiquement |
| `src/styles.css` | Feuille de styles Tailwind v4 + thème |

#### Routes (`src/routes/`)

| Fichier | Route | Description |
| --- | --- | --- |
| `__root.tsx` | Layout racine | En-tête, pied de page, `<Toaster />` et `<Outlet />` |
| `index.tsx` | `/` | Page d'accueil (rend `SiteApp`) |
| `auth.tsx` | `/auth` | Connexion / inscription administrateur |
| `_authenticated/route.tsx` | `/_authenticated/*` | Layout protégé par authentification |
| `_authenticated/admin.tsx` | `/admin` | Tableau de bord administrateur |
| `sitemap[.]xml.tsx` | `/sitemap.xml` | Sitemap dynamique, 27 pages, fréquence hebdomadaire |
| `robots[.]txt.tsx` | `/robots.txt` | Fichier robots dynamique |
| `cgi-bin/$.tsx` | `/cgi-bin/*` | Réponse neutre aux sondes automatisées |
| `$.tsx` | `/*` | Page 404 avec redirections utiles |
| `README.md` | — | Conventions de routing TanStack Start |

#### Composants (`src/components/`)

| Fichier | Description |
| --- | --- |
| `SiteApp.jsx` | Composant principal du site (header, hero, pages, formulaire d'inscription, rendez-vous, footer) |
| `metiers-data.js` | Catalogue des formations : titres, catégories, modules, images, prix |
| `metier-seo-data.js` | Titres, descriptions et données structurées de chaque fiche métier |
| `pole-seo-data.js` | Données SEO des pages de pôles |
| `faq-data.js` | Questions réponses de la page FAQ |
| `search-keywords.js` | Mots-clés injectés dans les balises meta |
| `ui/*.tsx` | Composants shadcn/ui réutilisables |
| `src/hooks/use-mobile.tsx` | Hook de détection mobile |

#### Internationalisation (`src/i18n/`)

| Fichier | Description |
| --- | --- |
| `index.ts` | Langues supportées, dictionnaires et détection pays/langue |
| `LanguageProvider.tsx` | Provider de langue, switcher et traduction DOM automatique |
| `geo.functions.ts` | Server functions de détection du pays visiteur |
| `*.json` | Dictionnaires : `fr` (source), `en`, `es`, `pt`, `ar`, `zh`, `hi`, `bn`, `ru`, `ur` |

#### Côté serveur (`src/lib/`)

| Fichier | Description |
| --- | --- |
| `neon.server.ts` | Accès serveur à Neon (passerelle Lovable ou `DATABASE_URL`) |
| `candidatures.functions.ts` | Enregistrement, liste et changement de statut des candidatures |
| `candidature-format.ts` | Mise en forme des champs de candidature |
| `candidature-email.ts` / `candidature-pdf.ts` | E-mail et PDF de confirmation de candidature |
| `mail.functions.ts` | Validation et envoi des e-mails (Graph, repli SMTP) |
| `rendezvous.functions.ts` | Formulaire de rendez-vous : sauvegarde Neon + réservation Bookings |
| `formateurs.functions.ts` | Candidatures formateur : validation, sauvegarde Neon, e-mails Graph avec pièces jointes |
| `formateur-documents.ts` | E-mails et PDF A4 des candidatures formateur (logo intégré) |
| `rendezvous-time.ts` | Durée officielle d'un rendez-vous (15 min) |
| `booking-document.ts` | Données et thème partagés des documents de rendez-vous |
| `booking-email.ts` | E-mail HTML de notification (tableaux, thème marine/or) |
| `booking-pdf.ts` | Récapitulatif PDF A4 paginé, avec logo |
| `booking-notifications.server.ts` | Envoi de la notification aux membres (e-mail + PDF joint) |
| `web3forms.ts` | Envoi des formulaires de contact |
| `utils.ts`, `error-*.ts`, `lovable-error-reporting.ts` | Utilitaires et gestion d'erreurs |

#### Intégrations Lovable Cloud (`src/integrations/supabase/`)

| Fichier | Description |
| --- | --- |
| `client.ts` | Client navigateur (auto-généré) |
| `client.server.ts` | Client côté serveur (auto-généré) |
| `auth-middleware.ts` | Middleware d'authentification des server functions |
| `auth-attacher.ts` | Attache le bearer token aux appels serveur |
| `previewAuthStorage.ts` | Stockage auth pour l'aperçu Lovable |
| `cron-auth.ts` | Authentification des tâches planifiées |
| `types.ts` | Types générés |

### Ressources visuelles

| Emplacement | Description |
| --- | --- |
| `public/favicon.png` | Favicon (emblème du logo) |
| `public/og-image.jpg` | Image de partage social |
| `public/sitemap.xml` | Sitemap statique de secours |
| `public/robots.txt` | Robots statique de secours |
| `src/assets/formations/` | Photos des pôles et des fiches métiers (JPG optimisés) |
| `src/assets/*.jpg` | Logo, page À propos, témoignages |
| `src/assets/logo-voomnet-pdf.png` | Logo intégré aux PDF |

### Backend / Migrations (`supabase/`)

| Fichier | Description |
| --- | --- |
| `config.toml` | Configuration auto-générée |
| `migrations/*.sql` | Rôles, fonctions d'admin (`claim_admin()`), RLS |

---

## Pages du site

| Route | Contenu |
| --- | --- |
| `/` | Accueil (slider hero, pôles, atouts, appel à l'action) |
| `/formations` | Les 4 pôles d'excellence |
| `/formations/<pole>` | Fiche d'un pôle |
| `/metiers` | Vue d'ensemble des formations |
| `/metiers/management` | Postes de management & direction |
| `/metiers/agents-maitrise` | Postes d'agent de maîtrise & techniciens |
| `/metiers/langues-communication` | Pôle Langues & Communication |
| `/metier/<slug>` | Fiche détaillée d'une formation |
| `/tarifs` | « Coût de la formation » : catalogue tarifé complet |
| `/a-propos` | Présentation de l'institut |
| `/contact` | Formulaire de contact et pièces à joindre au dossier |
| `/rendez-vous` | Prise de rendez-vous en ligne |
| `/faq` | Questions fréquentes (accessible depuis le pied de page) |
| `/devenir-formateur` | Candidature pour enseigner à l'institut (formulaire complet, CV et portfolio facultatifs) |
| `/meilleures-ecoles-hotellerie-restauration-cote-ivoire` | Guide des écoles (accessible depuis le pied de page) |
| `/auth`, `/admin` | Connexion et tableau de bord administrateur |

Le header ne contient ni FAQ ni Écoles CI, et le logo ne dépasse jamais la barre
(`h-[64px]`, `lg:h-[72px]`). Ces deux pages ne sont atteignables que par le pied de page.

---

## Catalogue des formations

Défini dans `src/components/metiers-data.js` et exposé par `MANAGER_METIERS`,
`AGENT_MAITRISE_METIERS`, `LANGUES_METIERS` et `ALL_METIERS` (trié par prix croissant).

### Management & direction (`MANAGER_METIERS`)

| Formation | Prix |
| --- | --- |
| Directeur d'Hôtel | 799 000 FCFA |
| Directeur de Restauration | 699 000 FCFA |
| Gouvernant / Gouvernante | 499 000 FCFA |
| Maître d'Hôtel | 499 000 FCFA |

### Agent de maîtrise & techniciens (`AGENT_MAITRISE_METIERS`)

| Formation | Prix |
| --- | --- |
| Cuisinier | 499 000 FCFA |
| Barman / Barmaid | 399 000 FCFA |
| Valet / Femme de Chambre | 299 000 FCFA |
| Serveur | 299 000 FCFA |
| Audit de Nuit / Réceptionniste | 299 000 FCFA |

### Langues & Communication (`LANGUES_METIERS`)

Les trois niveaux forment **un seul parcours sur une seule page**
(`/metier/anglais-tourisme-hotellerie`), avec un choix d'inscription par niveau.

| Niveau | Prix |
| --- | --- |
| Bases de la langue anglaise — débutant | 199 000 FCFA |
| Consolidation avant la spécialisation touristique — intermédiaire | 199 000 FCFA |
| Anglais du tourisme et de l'hôtellerie — professionnel | 299 000 FCFA |

### Fusions et suppressions actées

- **Audit de Nuit** et **Réceptionniste** ne font plus qu'une seule formation
  « Audit de Nuit / Réceptionniste » (l'ancienne adresse renvoie à la fiche fusionnée).
- **Cuisine** est devenu **Cuisinier** dans les titres ; la mention
  « Formation de Cuisinier(e) » n'apparaît que dans les descriptions.
- Les trois fiches d'anglais séparées ont été remplacées par une entrée de parcours unique.
- 15 métiers ont été définitivement retirés du catalogue, des tarifs et des pages :
  Apprenti Cuisinier, Aide Cuisinier, Plongeur, Sommelier, Caviste, Garçon de Café,
  Majordome, Préposé au Room Service, Agent de Blanchisserie, Concierge Médical,
  Guest Relations, Chef de Cuisine, Chef de Partie, Commis de Service, Portier / Bagagiste.
- Paires restées des pages distinctes à modules et prix communs :
  Maître d'Hôtel / Chef de Service, Serveur / Hôtesse d'Accueil, Barman / Mixologie.

---

## Prise de rendez-vous (Microsoft Bookings)

`/rendez-vous` affiche un formulaire natif aux couleurs du site — plus d'iframe ni de
seconde barre de défilement.

1. Le visiteur saisit nom, téléphone / WhatsApp, e-mail, formation souhaitée
   (liste du catalogue), date, heure (créneaux de 8 h à 17 h) et remarques.
2. La demande est enregistrée dans la table Neon `rendez_vous`.
3. Le serveur obtient un jeton Microsoft Graph (`client_credentials`), récupère le service
   du calendrier `VOOMNETFORMATION@voomnettechnology.ci` puis crée le rendez-vous,
   **d'une durée de 15 min** (`rendezVousEnd()`), fuseau `Africa/Abidjan`.
4. Microsoft envoie la confirmation au candidat.
5. Les cinq membres concernés reçoivent une notification : e-mail HTML mis en forme
   (thème marine `#032b5f` / or `#C9A44C`, lisible dans Outlook) avec en pièce jointe un
   **récapitulatif PDF A4 paginé** portant le logo et la référence du rendez-vous.
   L'e-mail et le PDF mentionnent l'adresse du centre — **Cocody Angré 9ème tranche star 14 –
   lot 320 ilot 15, 01 BP Abidjan 01, 12797** — avec un lien Google Maps
   (`https://maps.app.goo.gl/UNgfRNC2MFDieoE47`).
6. Le statut (`booked` / `failed`) et la référence Microsoft sont réécrits dans Neon.

Un échec d'e-mail ne relance ni n'annule jamais la réservation : le rendez-vous reste acquis.

---

## Candidatures et tableau de bord

- **Formulaire d'inscription** : nom, prénoms, date et lieu de naissance, nationalité,
  niveau d'étude, sexe, formation visée, coordonnées, message.
- **Pièces à Joindre au Dossier** (page Contact) : 2 photos d'identité récentes,
  1 copie de la pièce d'identité, 1 CV.
- **E-mail et PDF** de confirmation envoyés au candidat (`candidature-email.ts`,
  `candidature-pdf.ts`).
- **`/admin`** : statistiques, recherche, filtre par statut (`nouveau`, `contacté`,
  `inscrit`, `refusé`), fiche détaillée, export CSV et changement de statut — lu et écrit
  dans Neon.
- **Rôles** : l'accès est réservé aux comptes disposant du rôle `admin`
  (`public.has_role()`), attribution via `claim_admin()`.

---

## Page Devenir formateur

- **Formulaire** : nom, e-mail, téléphone, pays (liste d'Afrique de l'Ouest), domaine (Hébergement,
  Restauration, Barman, Réception / Réservation, Langues & Communication, Management), mode de
  formation (Présentiel, Distanciel, Les deux), années d'expérience, diplômes, disponibilité,
  lien CV, présentation et consentement obligatoire.
- **CV facultatif** : fichier PDF ou Word, **1,5 Mo maximum**.
- **Portfolio facultatif** : fichier PDF, Word, JPG ou PNG (1,5 Mo maximum) **ou un simple lien**
  (Drive, site web…) ; ni l'un ni l'autre n'est obligatoire.
- **Stockage** : table Neon `candidatures_formateurs`, fichiers enregistrés avec le dossier.
- **E-mails** : l'équipe reçoit une notification travaillée (logo intégré, profil complet, CV et
  portfolio joints, bouton de réponse) et le candidat une confirmation avec les étapes suivantes ;
  un **PDF A4 paginé portant le logo** est joint aux deux messages. Un échec d'e-mail n'annule
  jamais la candidature enregistrée.
- **Accès** : bouton « Envoyer ma candidature » en bas de l'accueil et de la page À propos, encadré
  d'appel à l'action dédié, et lien dans le pied de page.
- **Protection** : champ honeypot anti-spam ; page traduite dans les 10 langues du site.

---

## Multilingue

10 langues : français (source), anglais, espagnol, portugais, arabe, chinois, hindi,
bengali, russe, ourdou. Détection par pays/IP au premier visiteur, choix mémorisé dans
`localStorage` (`voomnet.lang`), support RTL pour l'arabe et l'ourdou, formatage protégé
des prix (`formatFcfa`, « Sur demande » sans tarif connu).

---

## SEO et performance

- **Sitemap** : 27 URL, `changefreq weekly` pour inviter Google à revenir chaque semaine,
  sans fausse date de modification ; servi par `/sitemap.xml` (Cache-Control 1 semaine)
  avec `public/sitemap.xml` en secours. Adresse déclarée : `https://www.voomnetformation.ci`.
- **Robots**, balises `title` / `description` / Open Graph propres à chaque page,
  données structurées des fiches métiers et images de partage.
- **Vitesse** : photos converties en JPG (18 Mo → 4,7 Mo), logo compressé,
  `loading="lazy"` + `decoding="async"` sur les images hors écran, `eager` pour les visuels
  des pôles, images locales plutôt que liens externes.
- **Images** : slider de l'accueil en plein écran avec effet Ken Burns (images uniquement
  sur la page d'accueil), petites images arrondies dans les bandeaux de pôles et de fiches,
  cadres fixes `aspect-[4/3]` (cartes) et `aspect-[16/10]` (fiches) remplis sans bord blanc
  ni déformation, cadrage calé vers le haut pour les visages, zoom de 5 % au survol.
- **Réseaux sociaux** : Facebook et YouTube liés dans le pied de page et sous les appels
  à l'action de l'accueil.

---

## Variables d'environnement

| Variable | Rôle | Où |
| --- | --- | --- |
| `M365_TENANT_ID`, `M365_CLIENT_ID`, `M365_CLIENT_SECRET` | Jeton Microsoft Graph (Bookings + e-mails) | Secrets Lovable et variables Vercel |
| `NEON_API_KEY` + `LOVABLE_API_KEY` | Accès Neon via la passerelle connecteur | Environnement Lovable |
| `DATABASE_URL` | Accès Neon direct | Environnement Vercel |
| `M365_SMTP_USER`, `M365_SMTP_PASSWORD` | Repli SMTP (`smtp.office365.com`) | Si Graph indisponible |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` | Authentification du tableau de bord | `.env` (auto-généré) |

Les autorisations Microsoft nécessaires sont `BookingsAppointment.ReadWrite.All` et
`Mail.Send`, en type *Application*, avec consentement administrateur.
Les clés ne doivent jamais apparaître dans le code, les journaux ou les discussions.

---

## Tests

```sh
bunx vitest run
```

- `src/lib/rendezvous-time.test.ts` : un rendez-vous démarré à 9 h se termine à 10 h 30.
- `src/lib/booking-notifications.test.ts` : notification envoyée aux cinq membres,
  format HTML, PDF A4 joint nommé d'après la date et le candidat.

---

## Déploiement

```sh
bun run build
```

Deux cibles utilisent la **même base Neon** :

- **Lovable Publish** — `https://www.voomnetformation.ci`
  (et l'adresse de secours `https://original-site-repro.lovable.app`) ;
- **Vercel** — dépôt GitHub `commercialvoomstore-beep/voomnetformation`,
  déploiement automatique en production, variables d'environnement
  `DATABASE_URL` et clés Microsoft 365 à maintenir.

Après toute modification de l'e-mail ou du PDF de rendez-vous, republier le site pour
mettre la nouvelle version en ligne.

---

## Journal des modifications récentes

- **Adresse de VOOMNET FORMATION dans les e-mails et PDF** : Cocody Angré 9ème tranche
  star 14 – lot 320 ilot 15, 01 BP Abidjan 01, 12797, avec un lien Google Maps
  (`https://maps.app.goo.gl/UNgfRNC2MFDieoE47`) ; présente dans la notification de
  rendez-vous (e-mail + PDF), les e-mails formateur (équipe et candidat, e-mail + PDF),
  et les e-mails et PDF de candidature.

- **Page Devenir formateur** : formulaire complet de candidature à l'enseignement, traduit dans
  les 10 langues, dossiers enregistrés dans Neon (`candidatures_formateurs`) et notifications
  Microsoft Graph ; lien ajouté au pied de page, au sitemap et à la page 404.
- **CV et portfolio facultatifs** : le CV accepte un PDF ou Word, le portfolio un fichier
  (PDF, Word, JPG, PNG) ou un simple lien, chacun limité à 1,5 Mo ; joints aux e-mails de
  l'équipe et mentionnés dans le PDF d'archivage.
- **Redesign des e-mails formateur** : logo intégré, mise en page soignée pour l'équipe et
  confirmation personnalisée au candidat, PDF A4 joint aux deux messages.
- **Boutons d'accès** : encadré « Devenir formateur » et bouton « Envoyer ma candidature »
  ajoutés en bas de l'accueil et de la page À propos, le lien du pied de page restant disponible.
- **Sélecteur d'indicatif téléphonique** : le champ Téléphone / WhatsApp du formulaire de
  rendez-vous réutilise le sélecteur de pays du formulaire d'inscription (drapeau, +225 par
  défaut) ; l'indicatif est transmis à Bookings et aux e-mails.
- **Page Rendez-vous multilingue** : la page et son lien du menu sont traduits dans les 9
  autres langues du site.

- **Notifications de rendez-vous** : les cinq membres du calendrier reçoivent une alerte
  après chaque réservation acceptée par Microsoft, et un récapitulatif PDF A4 est joint à
  l'e-mail.
- **Durée des rendez-vous** : alignée sur le service Bookings, soit 15 min, via un helper
  de timing unique partagé entre le calendrier et l'e-mail.
- **Présentation de l'e-mail** : passage du texte brut à un e-mail HTML structuré aux
  couleurs du site (tableaux compatibles Outlook), avec pagination du PDF et correction des
  longues lignes.
- **Base de données** : candidatures et rendez-vous déplacés dans Neon, consultables et
  modifiables depuis `/admin` ; Lovable Cloud ne conserve que l'authentification et les rôles ;
  suppression des doublons de candidatures.
- **Catalogue** : fusion d'Audit de Nuit et Réceptionniste en une seule formation à
  299 000 FCFA, ajout du pôle Langues & Communication (trois niveaux d'anglais réunis sur
  une page, de 199 000 à 299 000 FCFA), renommage « Cuisine » → « Cuisinier ».
- **Dossier d'inscription** : pièces à joindre réduites à 2 photos d'identité récentes,
  1 copie de la pièce d'identité et 1 CV.
- **SEO** : sitemap hebdomadaire de 26 pages publié et vérifié, robots et balises de
  partage par page.
- **Vitesse et images** : conversion en JPG, chargement différé, cadres fixes sans bord
  blanc, favicon reprenant l'emblème du logo.
- **Header** : barre compacte (`64px`, `72px` en grand écran), logo contenu, FAQ et
  Écoles CI déplacées dans le pied de page, boutons Facebook et YouTube ajoutés.
- **Stabilité** : résolution des erreurs de module importé dynamiquement (cache Vite
  désynchronisé) et des erreurs de build TypeScript.
