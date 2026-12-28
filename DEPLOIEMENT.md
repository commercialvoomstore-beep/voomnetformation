# Déployer sur Coolify (VPS Hostinger)

Cette branche est la version **Next.js** du site.

## Créer l'application

1. Coolify → **New Resource** → dépôt GitHub `voomnetformation`, branche `claude/vigilant-pasteur-e9xqsr`.
2. **Build Pack** : `Dockerfile`.
3. **Ports Exposes** : `3000`.
4. **Domains** : `https://www.voomnetformation.ci,https://voomnetformation.ci`
   (le domaine sans `www` est redirigé par l'application).
5. Chez votre registrar, faire pointer les enregistrements `A` de `@` et `www` vers l'IP du VPS.

## Variables d'environnement

| Variable | Rôle |
| --- | --- |
| `DATABASE_URL` | Base Neon : candidatures, rendez-vous, formateurs (**obligatoire**) |
| `M365_TENANT_ID`, `M365_CLIENT_ID`, `M365_CLIENT_SECRET` | E-mails et Microsoft Bookings via Graph |
| `M365_SMTP_USER`, `M365_SMTP_PASSWORD` | Envoi de secours par SMTP (facultatif) |
| `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY` | Envoi de secours Web3Forms (facultatif, à cocher **Build Variable**) |

Les valeurs publiques Supabase (connexion administrateur) sont lues dans le fichier `.env` du dépôt.

## Après le premier déploiement, vérifier

- une candidature, un rendez-vous et une candidature formateur (réception des e-mails) ;
- la connexion sur `/admin`.

## En local

```bash
bun install
bun run dev
```
