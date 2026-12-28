<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->
- Candidatures and rendez-vous are stored in Neon via src/lib/neon.server.ts (connector gateway on Lovable, DATABASE_URL on Vercel); Lovable Cloud only handles admin auth/roles. Why: the Vercel deployment uses the same Neon data.
- Booking member notifications use a server-only helper and the existing Microsoft Graph app credentials after successful appointment creation; mail failure never retries or invalidates the booking. Why: calendar access does not imply staff assignment or automatic notifications, and retries could duplicate appointments.
- Appointment end times use a single tested timing helper for both Microsoft Bookings and notification emails. Why: calendar reservations and staff emails must show the same duration.
- Booking meeting settings use a shared payload with explicit isLocationOnline and customer-facing additionalInformation, not staff-only serviceNotes; location and directions reuse the shared booking document constants. Why: Microsoft customer confirmations must include the same office details as staff emails and PDFs.
- Booking notifications render a table-based HTML email and an attached, paginated A4 PDF from shared booking details and document theme tokens. Why: Outlook compatibility and consistent archivable records without storing private PDFs publicly.
- Trainer applications (/devenir-formateur) are stored in Neon table candidatures_formateurs and emailed via Microsoft Graph from contact@voomnetformation.ci; email failure never cancels the save. Why: same data store and mail channel as bookings, no extra provider (Resend) needed.
- This branch runs on Next.js (App Router), self-hosted on Coolify through the Dockerfile; server calls are Server Actions in the *.functions.ts files. Why: the owner deploys to a Hostinger VPS. Lovable expects TanStack Start, so do not merge this into the Lovable-synced branch without the owner's decision.
