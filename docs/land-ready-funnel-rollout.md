# Land Ready funnel: implementation and launch dependencies

Prepared 30 November 2026. This branch combines the Property Hunt LIVE and Ask Relo foundation drafts, then aligns the acquisition journey with the supplied master plan.

## Included in this version

- `/move` and `/land-ready`: Ready, Right place, Rooted, rental and Buy variants, included Home & Life Map, clear service boundaries.
- `/london-move-map`: redirects to the included Map. New standalone checkout returns 410. Existing order verification and fulfilment remain available.
- `/workshop`: £100, 21 January 2027 at 13:00 London time, 75 minutes; registration 4 January. Dates come from the plan and can be overridden.
- `/land-ready/introduction`: video slot and written-offer link. No fake player or invented recording.
- Shared text/voice service policy, three introductory text questions, optional non-sensitive household/timing brief.
- Deterministic routing: upcoming workshop within ten days first; otherwise urgent or <=30-day moves go to the introduction; other moves go to the workshop. Expired or absent workshop dates go to the introduction. The 30-day urgency interpretation is an implementation assumption and can be adjusted.
- Sign-up stores the lead and exact consent version. Newsletter permission is separate, optional and unchecked. Only consenting leads are sent to beehiiv. Service routing still succeeds if newsletter sync fails, with an honest message and recorded status.
- Lead capture is rate limited through an atomic database function. Leads never grant paid-client access.
- Existing Property Hunt LIVE collaboration work retained; public routes and sitemap include the new pages.

## Deployment dependencies

1. Apply `supabase/migrations/20261130000100_land_ready_funnel.sql` through the existing Supabase project. RLS denies public reads and writes; the function is service-role only. Apply existing outstanding migrations first if necessary.
2. Confirm the preview/runtime has `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ASK_RELO_USAGE_SECRET`, the selected text-provider credentials, Retell credentials if voice is enabled, and beehiiv publication credentials. Do not expose credentials in chat or source control.
3. Validate real sign-up storage, optional newsletter sync, text answers and a browser voice call. Automated mocks verify failure paths, not external account configuration.
4. Upload the approved direct HTTPS video file and set `LAND_READY_VIDEO_URL`. The page uses an HTML video element, so use an MP4/WebM file URL, not a YouTube watch page.

## Commercial decisions needed before opening sales

The plan labels £4,500 rental and £15,000 Buy as assumptions. They appear in this review version, with booking closed. Confirm prices and tax treatment, deposit/balance schedule, scope/time window, any extension guarantee, cancellation terms and the applicable service requirements before release.

Payment buttons require explicit enable flags and allowlisted Stripe-hosted URLs. **Do not enable them simply to make the buttons appear.** First configure and verify the relevant Stripe product, correct total/deposit amount, service/event terms, receipts, cancellation path and fulfilment. If using payment links connected to the site's existing webhook, add dedicated Land Ready/workshop order handling first; the legacy generic webhook does not implement these new products. A Payment Link must not accidentally be treated as a supplier subscription.

- `LAND_READY_SALES_ENABLED=1`
- `LAND_READY_RENTAL_PAYMENT_LINK` and `LAND_READY_BUY_PAYMENT_LINK`
- `RELO_WORKSHOP_SALES_ENABLED=1` and `RELO_WORKSHOP_PAYMENT_LINK`
- Optional `RELO_WORKSHOP_AT`, `RELO_WORKSHOP_REGISTRATION_AT` as ISO timestamps; `RELO_WORKSHOP_AT=none` removes the scheduled event.
- Optional `BEEHIIV_LAND_READY_AUTOMATION_ID` for an approved nurture sequence. Without it, beehiiv uses the normal welcome email. Workshop buyer follow-up and the three-day sales sequence are not yet configured.

These flags are off by default. No Stripe products, payment links, provider settings or production credentials were modified by this branch.

## Separate client-service phase

Authenticated client access, a stored case brief, milestone progress and client-specific Ask Relo memory still need implementation and account-level testing. This version intentionally does not grant these features to a lead or promise they already exist. Relo Circle is not sold here.

## Operational checks

- Apply retention alongside the existing jobs: signup limit hashes older than 90 days, unconverted leads older than 24 months (subject to active service or legal hold).
- Review `newsletter_status = 'failed'` before retrying a sync; check present consent and suppression state. Do not auto-reactivate an unsubscribed reader.
- Track signup completion, route clicks, paid tickets and paid moves separately. An interest registration is not a ticket or a sale.
- Before merge, review desktop/mobile layout and production build, confirm all new pages are allowed by middleware, and test Map legacy order support.
