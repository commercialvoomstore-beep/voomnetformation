# StaffHôtel — Structure du projet (proposition à valider)

Stack : Next.js (App Router) + TypeScript + Tailwind CSS + Prisma (PostgreSQL / Neon) + next-auth (credentials, sessions JWT).
Police : **Inter** (via `next/font/google`), titres en 600–700, texte courant en 400–500 : sobre et lisible pour un usage professionnel.

```
staffhotel/
├── prisma/
│   ├── schema.prisma            # modèle de données (ce fichier est déjà prêt)
│   ├── migrations/              # générées par `prisma migrate dev`
│   └── seed.ts                  # données de démo ivoiriennes
├── public/
│   ├── uploads/                 # stockage local des documents (dev uniquement, ignoré par git)
│   └── images/                  # logo, visuels des métiers
├── src/
│   ├── app/
│   │   ├── layout.tsx           # police Inter, métadonnées, fournisseurs
│   │   ├── globals.css
│   │   ├── (public)/            # en-tête et pied de page publics + bouton WhatsApp
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx                     # /
│   │   │   ├── offres/page.tsx              # /offres (filtres)
│   │   │   ├── offres/[id]/page.tsx         # /offres/[id]
│   │   │   ├── metiers/[slug]/page.tsx      # gabarit de page métier
│   │   │   ├── a-propos/page.tsx
│   │   │   ├── contact/page.tsx
│   │   │   ├── mentions-legales/page.tsx
│   │   │   ├── cgu/page.tsx
│   │   │   └── confidentialite/page.tsx
│   │   ├── (auth)/
│   │   │   ├── connexion/page.tsx
│   │   │   ├── inscription/page.tsx         # choix candidat / employeur
│   │   │   └── verification/page.tsx        # saisie du code (simulé en V1)
│   │   ├── candidat/            # layout : barre de navigation candidat (maquette 4)
│   │   │   ├── layout.tsx
│   │   │   ├── tableau-de-bord/page.tsx     # offres conseillées + taux de complétion
│   │   │   ├── profil/page.tsx              # formulaire en 6 étapes
│   │   │   └── candidatures/page.tsx
│   │   ├── employeur/           # layout : barre de navigation employeur (maquettes 1 et 3)
│   │   │   ├── layout.tsx                   # bannière « Compte en cours de validation »
│   │   │   ├── tableau-de-bord/page.tsx
│   │   │   ├── nouvelle-demande/page.tsx
│   │   │   ├── demandes/page.tsx
│   │   │   ├── demandes/[id]/page.tsx
│   │   │   └── candidats-proposes/page.tsx
│   │   ├── admin/               # layout : barre latérale vert profond (maquette 2)
│   │   │   ├── layout.tsx
│   │   │   ├── tableau-de-bord/page.tsx     # indicateurs + aperçu du pipeline
│   │   │   ├── candidats/page.tsx
│   │   │   ├── candidats/[id]/page.tsx      # documents, badge, notes internes
│   │   │   ├── employeurs/page.tsx
│   │   │   ├── demandes/page.tsx
│   │   │   ├── demandes/[id]/page.tsx       # proposer des candidats, « Accorder », historique
│   │   │   ├── placements/page.tsx          # kanban du pipeline
│   │   │   └── utilisateurs/page.tsx
│   │   └── api/
│   │       ├── auth/[...nextauth]/route.ts
│   │       └── fichiers/[...cle]/route.ts   # sert les documents privés après contrôle des droits
│   ├── components/
│   │   ├── ui/                  # Button, Badge, Card, Input, Select, Table, Stepper, Modal…
│   │   ├── layout/              # Header, Footer, AdminSidebar, BoutonWhatsApp
│   │   ├── candidat/            # CarteOffre, BarreCompletion, étapes du profil
│   │   ├── employeur/           # CarteCandidatPropose (coordonnées masquées), TableDemandes
│   │   └── admin/               # Kanban, CarteKanban, TableauHistorique, NotesInternes
│   ├── lib/
│   │   ├── prisma.ts            # client Prisma singleton
│   │   ├── auth.ts              # configuration next-auth + helpers getSession/requireRole
│   │   ├── permissions.ts       # règles métier d'accès (coordonnées, salaire, employeur non validé)
│   │   ├── pipeline.ts          # transitions de statut autorisées + écriture de l'historique (transaction)
│   │   ├── completion.ts        # calcul du taux de complétion du profil
│   │   ├── notifications.ts     # crée la notification + e-mail (journalisé en dev)
│   │   ├── stockage/            # interface Stockage { put, get, delete } → local / S3
│   │   ├── validation/          # schémas Zod des formulaires
│   │   └── format.ts            # FCFA, dates en fr-CI, téléphone +225
│   ├── server/actions/          # Server Actions par domaine (candidat, employeur, admin)
│   └── proxy.ts                 # protection des routes par rôle (ex-middleware dans Next 16)
├── tailwind.config.ts           # palette de la charte (primaire #0F3D3E, accent #C8873C…)
├── .env.example
└── README.md
```

## Comment les règles métier sont garanties

| Règle | Où elle est appliquée |
|---|---|
| Coordonnées masquées tant que non « accordé » | `lib/permissions.ts` : les requêtes employeur ne sélectionnent jamais `telephoneContact`/`whatsapp` si `proposition.accordeAt` est vide. Le masquage se fait côté serveur, pas seulement à l'affichage. |
| Prétentions salariales invisibles pour l'employeur | Même mécanisme : `pretentionSalariale` est exclu de tous les `select` côté employeur. |
| Employeur non validé : aucun candidat visible, aucune demande possible | `employeur/layout.tsx` affiche la bannière, et les Server Actions renvoient une erreur si `statutValidation ≠ VALIDE`. |
| Chaque transition tracée | `lib/pipeline.ts` est le seul point d'écriture des statuts. Il met à jour le statut **et** insère une ligne `HistoriqueStatut` dans la même transaction. |
| Accès par rôle | `proxy.ts` (préfixes `/candidat`, `/employeur`, `/admin`) plus une vérification dans chaque Server Action. |
