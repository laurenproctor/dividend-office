# Independent deployment

The existing wrangler.jsonc still deploys the proxy. Do not use it for the independent application.

Build with `node scripts/build-cloudflare.mjs`. The output uses static assets rather than embedding images and videos inside the Worker.

Before replacing the gateway:

1. Authenticate Wrangler to account 284c7a7f756f5078c5eaf5f3a80c821b using OAuth or a securely stored scoped deployment token.
2. Create D1 database `dividend-office` and R2 bucket `dividend-office-files` on the approved free allowances. Stop if Cloudflare requires a paid plan or a new billing agreement.
3. Copy direct.example.jsonc to ignored direct.jsonc and replace the database ID with the returned real ID. Apply the checked-in Drizzle migrations using Wrangler D1 migrations.
4. Export and verify the existing Sites records and R2 objects before moving them. Preserve identity IDs, owner binding, signatures, import history, and notification state. Copy the existing encryption key securely if encrypted connector records move. Never generate a replacement key for existing ciphertext.
5. Set CONNECTION_ENCRYPTION_KEY and any configured STRIPE_SECRET_KEY using the deployment secret interface. Never commit them.
6. Register the workers.dev origin with Neon Auth. Retain the existing auth tenant and verify owner email/password access before cutover. Direct requests strip all caller identity headers and accept only verified session tokens.
7. Deploy using `wrangler deploy --config cloudflare/direct.jsonc`. Test spoofed identity rejection, owner login, client invitations, isolation, demo seed, CSV export and static assets.
8. Migrate the review notification queue and its tool/automation destination together before enabling the new contact form for public use. The direct /mcp endpoint deliberately stays unavailable until this migration is implemented.

The current Sites deployment is preserved. This document does not confirm Cloudflare deployment, resource creation, migration, or live verification.

## December 5 setup checkpoint

Created and verified empty D1 database `dividend-office`, ID `1a1b7f45-8ec8-429e-887f-f526c6739e48`, on account `284c7a7f756f5078c5eaf5f3a80c821b`. The ignored direct.jsonc now names this real database. No tables or existing records have been migrated.

R2 setup blocked: dashboard reports that the prior R2 subscription was removed. Re-enabling requires accepting a renewing usage-billed agreement against the existing payment method. No agreement was accepted and no bucket created. Owner requires free deployment; resolve this before cutover. Dashboard currently offers 10 GB standard storage, 1M Class A and 10M Class B operations monthly free, with overage charges. No hard spending cap was verified.

Independent build and direct-entry boundary checks passed. Real Neon signup/login/JWT/session validation passed using a labelled synthetic account. Portal checks passed locally. This does not verify a deployed Cloudflare login. Database schema, record/file migration, runtime secrets, notification migration and independent deployment remain pending. Existing gateway and Sites remain unchanged.

## December 5 continued migration preparation

R2 is active. Created `dividend-office-files` in Eastern North America with Standard storage, public development URL disabled, no public domain and no CORS policy. The bucket is empty. Dashboard reported 5.84 GB account storage and $0.00 billable usage. No hard cost cap verified; the strict $0 requirement must not be represented as guaranteed by these figures.

Read the complete Sites database inventory: 33 tables, six rows across accounts (1), portal_audit (2), portal_clients (2), review_requests (1). No truncated values/columns/rows or additional pages were reported. Connector credential tables, imports, files, records, signatures, members, invitations, notification and profile tables were empty at capture. This is not proof that the source R2 bucket contains no orphan objects. No source object deletion is authorized.

`scripts/prepare-cloudflare-migration.mjs` validated this snapshot against all checked-in migrations in disposable local SQLite, compared restored row hashes and foreign keys, then wrote a restricted local `.migration/` pack (ignored by Git). No production import occurred. Preserve source IDs and request delivery state. Re-read source before applying to catch intervening changes. Fresh standalone build, spoofed-header/privacy checks and portal regression passed; no live Cloudflare application acceptance is claimed.

Neon project `polished-queen-28567078`, branch `br-wandering-mouse-bc49bfz7`, already trusts both the Sites and workers.dev origins. Email/password is enabled. An empty `portal_owner_binding` does not alone block owner login: code also recognizes a verified owner email. If the owner's email is not verified, establish the binding through the existing native-owner plus Neon-token flow. Do not replace that check with an email-string-only grant.

Installed Wrangler 4.92.0 through the official npm registry cache. No Cloudflare CLI authentication was found. Deployment authorization remains required before any CLI schema import, Worker update or secret setup. No credentials are committed or exported in the migration pack. There are no stored connector ciphertext rows requiring the old encryption key at capture; recheck before choosing secret setup.

Direct hosting now refuses review submissions until `NOTIFICATION_MIGRATION_READY=1`. Leave it unset until the queue, its authenticated tool access and automation destination are migrated and verified. The current live Sites form and notification automation remain unchanged. Next: authorize scoped deployment access, revalidate the snapshot, apply schema/data to the new empty database, verify hashes/counts, then test owner login, private files and invitation isolation before cutover. Do not replace the working gateway with an incompletely tested application.
