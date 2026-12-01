# TalentHôtel CI — plateforme de placement en hôtellerie-restauration

MVP de la plateforme de mise en relation entre employeurs (hôtels, restaurants, traiteurs, événementiel)
et candidats vérifiés, à Abidjan. Nom provisoire du projet : StaffHôtel. Le nom affiché se change dans `src/lib/config.ts`.

**Stack** : Next.js 16 (App Router, TypeScript) · Tailwind CSS 4 · Prisma 6 + PostgreSQL (compatible Neon) ·
next-auth 4 (identifiants + sessions JWT) · police Inter.

## Installation en local

Prérequis : Node.js 20 ou plus, et une base PostgreSQL (locale, Docker ou Neon).

```bash
cd staffhotel
npm install
cp .env.example .env        # puis renseignez DATABASE_URL, DIRECT_URL et NEXTAUTH_SECRET
npm run db:migrate          # crée les tables
npm run db:seed             # charge les données de démonstration
npm run dev                 # http://localhost:3000
```

PostgreSQL avec Docker, si besoin :

```bash
docker run -d --name staffhotel-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=staffhotel -p 5432:5432 postgres:16
```

Avec cette base, l'URL à mettre dans `.env` est `postgresql://postgres:postgres@localhost:5432/staffhotel`.

Pour repartir de zéro : `npm run db:reset` (supprime tout, rejoue les migrations et le seed).

## Comptes de démonstration

Mot de passe commun : **`Demo2025!`** (connexion par e-mail ou par téléphone).

| Compte | Rôle |
|---|---|
| `admin@talenthotel.ci` | Administrateur |
| `conseiller@talenthotel.ci` | Conseiller agence |
| `employeur@talenthotel.ci` | Employeur validé (Hôtel Lagune Plateau) |
| `cheztantie@resto.ci` | Employeur **en attente de validation** |
| `candidat@talenthotel.ci` | Candidate vérifiée (Awa Koné) |

Les établissements de démonstration sont fictifs. Les quartiers sont ceux d'Abidjan.

## Vérification du téléphone (simulée)

Aucun SMS n'est envoyé en V1. À l'inscription, le code à 6 chiffres est affiché dans le terminal de `npm run dev` :

```
🔐 [SMS simulé] Code de vérification pour +2250700000000 : 123456
```

Les e-mails de notification sont écrits de la même façon (`📧 [e-mail simulé]`). Pour brancher un vrai fournisseur,
modifiez `envoyerEmail` dans `src/lib/notifications.ts` et `envoyerCode` dans `src/lib/verification.ts`.

## Avancement

| Étape | Contenu | État |
|---|---|---|
| 1 | Schéma Prisma, migration, seed | ✅ |
| 2 | Pages publiques, inscription / connexion / vérification, protection des routes par rôle | ✅ |
| 3 | Espace candidat : profil en 6 étapes, offres filtrées, candidature en un clic, suivi, documents | ✅ |
| 4 | Espace employeur : demandes, candidats proposés (coordonnées masquées), entretiens, factures, fiche établissement | ✅ |
| 5 | Back-office : validations, « Accorder », pipeline kanban, placements, facturation, utilisateurs, journal | ✅ |

## Tests automatisés

Quatre scénarios de bout en bout (Playwright) rejouent les parcours dans un vrai navigateur et vérifient l'état
de la base : pages publiques et inscription, espace candidat, espace employeur, back-office. Ils contrôlent aussi
les règles de confidentialité : coordonnées masquées avant accord, notes internes et prétentions jamais
visibles hors de l'agence, cloisonnement entre employeurs.

```bash
npx playwright install chromium   # une seule fois
npm run test:e2e                  # build puis tests (environ 2 minutes)
```

⚠️ Les tests **réinitialisent la base** avec les données de démonstration. Ils refusent de démarrer si
`DATABASE_URL` ne pointe pas vers une base locale. `psql` doit être installé (vérifications en base).
Les captures d'écran sont enregistrées dans `test-results/captures/`.

## Rôles dans le back-office

| | Conseiller | Administrateur |
|---|---|---|
| Vérifier les profils et contrôler les documents | ✅ | ✅ |
| Gérer les demandes, proposer, **Accorder**, confirmer les placements | ✅ | ✅ |
| Pipeline kanban, suivi des périodes d'essai, notes internes | ✅ | ✅ |
| Valider ou refuser les comptes employeurs | — | ✅ |
| Facturation (enregistrer les paiements) | — | ✅ |
| Utilisateurs et rôles, journal d'activité | — | ✅ |

Un compte suspendu perd l'accès immédiatement, même s'il était connecté.

## Tester les critères d'acceptation

1. **Profil incomplet** : créez un compte candidat (le code s'affiche dans le terminal), ouvrez une offre et cliquez sur
   « Postuler ». Vous êtes redirigé vers l'étape manquante du profil, puis ramené à l'offre une fois le profil complet.
2. **Employeur non validé** : connectez-vous avec `cheztantie@resto.ci`. Le message « Compte en cours de validation »
   s'affiche et aucune demande ne peut être publiée. Validez ensuite le compte avec `admin@talenthotel.ci` (Employeurs).
3. **Accorder** : avec `employeur@talenthotel.ci`, ouvrez « Candidats proposés » : Mohamed D. a ses coordonnées masquées.
   Avec `admin@talenthotel.ci`, ouvrez la demande « Cuisinier(ère) cuisine ivoirienne… » et cliquez sur « Accorder les
   coordonnées » pour Mohamed Diabaté. Côté employeur, son nom complet et son téléphone apparaissent. Le Traiteur Délices
   d'Afrique, à qui Mohamed est aussi proposé, ne les voit toujours pas (`delicesdafrique@traiteur.ci`).

## Documents des candidats

Les fichiers déposés (pièces d'identité, CV, photos) sont stockés **hors de `/public`**, dans `STOCKAGE_DIR`
(par défaut `./stockage-local`, ignoré par git). Ils ne sont servis que par `/api/fichiers/...`, au candidat
propriétaire et à l'agence. Les employeurs n'y ont jamais accès. Formats acceptés : PDF, JPG, PNG et WebP,
5 Mo maximum. Le type réel du fichier est vérifié, pas seulement son extension.

Sur Vercel, le disque n'est pas persistant : il faudra brancher un stockage S3-compatible (classe à écrire dans
`src/lib/stockage/`, qui implémente l'interface `Stockage`).

## Organisation

Voir [`STRUCTURE.md`](./STRUCTURE.md). Points clés :

- `src/proxy.ts` : redirection par rôle sur `/candidat`, `/employeur`, `/admin`. Dans Next.js 16, `middleware.ts` s'appelle `proxy.ts`. Chaque page revérifie aussi le rôle avec `exigerRole()`.
- `src/lib/offres.ts` : une offre publique est une demande `publiee` d'un employeur **validé**, encore ouverte. Seuls des champs publics sont lus.
- `src/lib/permissions.ts` : accès aux données côté employeur. Les coordonnées d'un candidat ne sont lues en base que pour une proposition « accordée » ; prétentions salariales, documents et notes internes ne sont jamais sélectionnés.
- `src/lib/pipeline.ts` : seul point d'écriture des statuts (demande, proposition, placement). Chaque changement est enregistré avec sa date et son auteur dans `historique_statuts`.
- `prisma/schema.prisma` : modèle de données complet, commenté.

## Déploiement (Vercel + Neon)

1. Créez une base Neon. Mettez l'URL **poolée** dans `DATABASE_URL` et l'URL **directe** dans `DIRECT_URL`.
2. Dans Vercel, réglez le dossier racine sur `staffhotel` et ajoutez les variables de `.env.example`, avec un vrai `NEXTAUTH_SECRET` et `NEXTAUTH_URL` égal à l'URL publique.
3. Commande de build : `prisma migrate deploy && next build`.
