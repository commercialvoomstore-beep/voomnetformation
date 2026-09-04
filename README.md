# Voomnet Formation — Institut
 d'Excellence Hôtellerie & Restauration

Site web officiel de **Voomnet Formation**, centre de formation dédié aux métiers de l'hôtellerie, de la restauration, de la réception et des langues professionnelles. Le site présente les formations, collecte les candidatures et expose un tableau de bord administrateur sécurisé.

Ce projet a été construit avec [Lovable](https://lovable.dev).

---

## Stack technique

- **Framework** : TanStack Start v1 (React 19 + Vite 7)
- **Styling** : Tailwind CSS v4 + shadcn/ui
- **Backend / Auth / BDD** : Lovable Cloud (Supabase)
- **Langues** : Système i18n maison avec détection géographique (10 langues dont arabe/ourdou RTL)
- **Déploiement** : Edge Cloudflare (preset Nitro `cloudflare-module`)

---

## Démarrage local

```sh
git clone <this-repository-url>
cd <repository-name>
bun install
bun run dev
```

Le serveur de développement démarre sur `http://localhost:8080`.

---

## Structure du projet

### Racine

| Fichier | Description |
| --- | --- |
| `package.json` | Dépendances et scripts du projet |
| `bun.lock` | Lockfile texte des dépendances (Bun) |
| `bunfig.toml` | Configuration de Bun |
| `vite.config.ts` | Configuration Vite / TanStack Start |
| `tsconfig.json` | Configuration TypeScript |
| `eslint.config.js` | Configuration ESLint |
| `components.json` | Configuration shadcn/ui |
| `.prettierrc` / `.prettierignore` | Configuration Prettier |
| `.env` | Variables d'environnement (Supabase, etc.) |
| `AGENTS.md` | Instructions pour les agents Lovable |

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
| `src/routes/__root.tsx` | Layout racine | En-tête, pied de page et `<Outlet />` |
| `src/routes/index.tsx` | `/` | Page d'accueil (rend `SiteApp`) |
| `src/routes/auth.tsx` | `/auth` | Connexion / inscription administrateur |
| `src/routes/_authenticated/route.tsx` | `/_authenticated/*` | Layout protégé par authentification Supabase |
| `src/routes/_authenticated/admin.tsx` | `/admin` | Tableau de bord administrateur (candidatures, statistiques, export CSV) |
| `src/routes/README.md` | — | Conventions de routing TanStack Start |

#### Composants

| Fichier | Description |
| --- | --- |
| `src/components/SiteApp.jsx` | Composant principal du site (header, hero, formations, formulaire, footer, etc.) |
| `src/components/ui/*.tsx` | Composants shadcn/ui réutilisables (button, card, dialog, table, etc.) |
| `src/hooks/use-mobile.tsx` | Hook de détection mobile |

#### Internationalisation (`src/i18n/`)

| Fichier | Description |
| --- | --- |
| `src/i18n/index.ts` | Langues supportées, dictionnaires et détection pays/langue |
| `src/i18n/LanguageProvider.tsx` | Provider de langue, switcher et traduction DOM automatique |
| `src/i18n/geo.functions.ts` | Server functions pour détecter le pays visiteur |
| `src/i18n/*.json` | Dictionnaires de traduction : `fr` (source), `en`, `es`, `pt`, `ar`, `zh`, `hi`, `bn`, `ru`, `ur` |

#### Intégrations Supabase (`src/integrations/supabase/`)

| Fichier | Description |
| --- | --- |
| `client.ts` | Client Supabase navigateur (auto-généré) |
| `client.server.ts` | Client Supabase côté serveur (auto-généré) |
| `auth-middleware.ts` | Middleware d'authentification pour les server functions |
| `auth-attacher.ts` | Attache automatiquement le bearer token Supabase aux appels server |
| `previewAuthStorage.ts` | Stockage auth pour l'aperçu Lovable |
| `cron-auth.ts` | Gestion de l'authentification cron |
| `types.ts` | Types Supabase générés |

#### Utilitaires (`src/lib/`)

| Fichier | Description |
| --- | --- |
| `src/lib/utils.ts` | Fonctions utilitaires (cn, etc.) |
| `src/lib/error-capture.ts` | Capture d'erreurs |
| `src/lib/error-page.ts` | Page d'erreur |
| `src/lib/lovable-error-reporting.ts` | Reporting d'erreurs Lovable |

### Ressources statiques

| Fichier | Description |
| --- | --- |
| `public/favicon.png` | Favicon du site (logo Voomnet) |
| `public/robots.txt` | Instructions pour les robots d'indexation |
| `src/assets/logo-voomnet.png` | Logo Voomnet |
| `src/assets/standards-mondiaux.png` | Image de la section « Standards mondiaux » |

### Backend / Migrations (`supabase/`)

| Fichier | Description |
| --- | --- |
| `supabase/config.toml` | Configuration Supabase (auto-générée) |
| `supabase/migrations/*.sql` | Migrations SQL : tables `candidatures`, `user_roles`, fonctions d'admin, RLS |

---

## Fonctionnalités clés

- **Présentation des formations** : 4 pôles (Hébergement, Restauration, Réception/Réservation, Langues) avec fiches métiers et modules détaillés.
- **Candidatures en ligne** : formulaire relié à la base de données Supabase.
- **Tableau de bord admin** : statistiques, recherche, filtre par statut, fiche détaillée et export CSV.
- **Multilingue** : 10 langues, détection automatique par pays/IP, persistance du choix, support RTL.
- **Design responsive** : header professionnel, navigation mobile, hero slider.

---

## Déploiement

Le projet est prêt pour un déploiement sur l'infrastructure edge Cloudflare via Nitro. Pour publier :

```sh
bun run build
```

Puis déployez le dossier `dist/` selon votre workflow (Lovable Publish, Vercel, Cloudflare Pages, etc.).

---

## Catalogue des métiers (état actuel)

Le catalogue est défini dans `src/components/metiers-data.js` et exposé via `MANAGER_METIERS`, `AGENT_MAITRISE_METIERS` et `ALL_METIERS`. Chaque métier possède une fiche complète (description courte/longue, image, modules et prix en FCFA).

### Pôle Management (`MANAGER_METIERS`)

| Métier | Prix |
| --- | --- |
| Directeur d'Hôtel | 799 000 FCFA |
| Maître d'Hôtel / Chef de Service | 499 000 FCFA |
| Chef d'Étage | 499 000 FCFA |
| Chef de Réception | 499 000 FCFA |
| Gouvernant(e) Général(e) | 499 000 FCFA |
| Responsable Bar-Restaurant | 499 000 FCFA |

### Pôle Agents de maîtrise (`AGENT_MAITRISE_METIERS`)

| Métier | Prix |
| --- | --- |
| Commis de Cuisine | 399 000 FCFA |
| Serveur / Hôtesse d'Accueil | 299 000 FCFA |
| Barman / Mixologie | 399 000 FCFA |
| Réceptionniste | 299 000 FCFA |
| Night Auditor | 299 000 FCFA |
| Concierge | 299 000 FCFA |
| Femme de Chambre / Valet | 299 000 FCFA |
| Préposé à l'Entretien | 249 000 FCFA |

### Métiers retirés du catalogue

Les fiches suivantes ont été définitivement supprimées de `metiers-data.js`, de la table des tarifs (`TARIFS` dans `SiteApp.jsx`) et de toute référence dans le site :

- Apprenti Cuisinier, Aide Cuisinier, Plongeur
- Sommelier, Caviste
- Garçon de Café, Majordome
- Préposé au Room Service, Agent de Blanchisserie
- Concierge Médical, Guest Relations
- Chef de Cuisine, Chef de Partie
- Commis de Service, Portier / Bagagiste

### Métiers associés (pages séparées, mêmes modules et prix)

Ces trois paires restent des pages distinctes mais partagent des modules et un tarif identiques :

- Maître d'Hôtel / Chef de Service
- Serveur / Hôtesse d'Accueil
- Barman / Mixologie

---

## Journal des modifications récentes

- **Header** : refonte du menu desktop en version compacte, alignée et professionnelle (espacement maîtrisé entre `lg` et `xl`, suppression des retours à la ligne intempestifs, cohérence des accents en marine `#032b5f` et or `#C9A44C` sur les menus déroulants et le menu mobile, à la place du violet resté par erreur).
- **Catalogue des formations** : suppression totale de 15 métiers demandés (voir liste ci-dessus) et fusion des trois paires de métiers associés en pages uniques partageant modules et prix.
- **Stabilité de l'environnement de développement** : résolution d'erreurs `Failed to fetch dynamically imported module` liées à un cache Vite (`node_modules/.vite`) désynchronisé après des redémarrages successifs du serveur ; nettoyage des processus dupliqués et redémarrage propre du serveur sur le port attendu.
- **Déploiement Vercel** : confirmation que le dépôt GitHub `commercialvoomstore-beep/voomnetformation` est connecté au projet Vercel avec déploiement automatique en production sur la branche `runtime-error-resolution`.
