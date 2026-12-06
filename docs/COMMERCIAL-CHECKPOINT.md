# Commercial system: foundation checkpoint

This is Phase 1 repair work, not completion of the ten-phase operating system. No deployment, production migration, client communication, invoice or payment was performed. Tests use a disposable database and mocked providers. Incremental infrastructure charges: $0 from this work. No new runtime dependencies.

## Repairs

- Enable foreign keys in the portal test database. Restore synthetic membership through invitation acceptance before testing agreement signatures. Clear the synthetic Stripe price explicitly so setup succeeds. Preserve the access-removal regression.
- Recompute stored document SHA-256 before accepting a signature, rather than trusting stored hash metadata alone.
- Fail closed for commercial mutations unless COMMERCIAL_WRITES_ENABLED=1. Require COMMERCIAL_LEGAL_APPROVED=1 to issue engagement agreements. Leave both unset outside isolated tests until the outstanding requirements below pass review.
- Block native invoice creation on Stripe-linked accounts until explicit billing-obligation allocation exists. A checkbox alone cannot establish that a charge is distinct from a subscription.
- Use America/New_York calendar dates for invoice creation and engagement activation.
- Add the four commercial tables to Drizzle schema and restore missing 0009 and 0010 snapshots. Existing SQL and journal history remain unchanged. Drizzle generation reports no schema changes. SQL remains authoritative for deferred document foreign keys, which the schema API does not express.

## Validation

Passed build-worker.py and validate-artifact.mjs; test-accounts, test-review-requests, test-acton, test-prelude, test-portal, test-commercial-math and test-commercial-schema. Provider calls in connector tests are mocked. Coverage includes private account workflows, CSRF, unverified-owner rejection, cross-tenant access, document hash corruption, disabled commercial writes, duplicate invoices/payments, overpayment refusal, partial payment balances, NET30, leap years, pre-due/future payments, New York dates, foreign keys and rollback.

The email-auth test calls the real Neon service and was intentionally not run. The local adapter does not prove remote D1 concurrency or gateway session behavior. Those require isolated integration tests before cutover. No new UI was built at this checkpoint, so there are no new interface screenshots or mobile/accessibility acceptance results.

## Original migration and architecture findings (resolved below)

0007_loving_morlocks.sql exists and applies locally. The branch is eleven commits ahead of GitHub main, whose last migration is 0008. However, the newer Sites source uses 0009 through 0015 for connector and data features. This branch instead assigns 0009 and 0010 to commercial tables. Never apply this migration directory to the current Sites database. Never infer migration equivalence from a numeric prefix. Reconcile the source baselines and inspect the destination migration ledger read-only before designing separately approved additive migrations. Preserve historical SQL and deployed data.

The branch's generated Sites Worker embeds assets and is approximately 10.4 MB uncompressed. ESM validation is not proof that this artifact can deploy within Cloudflare Free limits. Reconcile it with the newer standalone assets-binding build before direct deployment. The current gateway delegates to Sites and does not apply this branch by itself.

## Required before dependent phases advance

- Obtain the full 29-section legal text and record explicit template approval. The attachment specifies requirements, not the actual approved contract text. Do not invent approved clauses. The existing frontend template is condensed.
- Link immutable versions to structured commercial and processing terms. Current editable draft/fee columns are insufficient to authorize recurring obligations. Add draft editing, internal review, revision history, separately executed amendments, declined status and durable signatory evidence, including owner consent and authority.
- Replace timestamp-based dependent-write tests with durable transition tokens for concurrency guarantees. Add concurrent signature, issue and withdrawal integration tests on isolated D1. Protect issued documents and historical ledger entries with database-level immutability enforcement.
- Implement explicit native versus Stripe obligation allocation, deterministic billing identifiers, invoice numbering/line items, append-only credits/reversals, disputes, voids and legally approved late-charge assessment. Current late charges are estimates only. No assessment endpoint was added.
- Build owner-only Managing Director departments, tenant-scoped Your Engagement, operational obligation generation, deliverables, costs/profitability and governance workflows. These remain pending, not implied by this checkpoint.
- Implement mock-only auth tests, complete financial concurrency tests, full application regressions, responsive and accessibility acceptance, and downloadable invoice PDFs.

## Reproduction and deployment gate

Local commands:

```
npm ci --ignore-scripts
npm run build
npm run validate
node scripts/test-accounts.mjs
node scripts/test-review-requests.mjs
node scripts/test-acton.mjs
node scripts/test-prelude.mjs
node scripts/test-portal.mjs
node scripts/test-commercial-math.mjs
node scripts/test-commercial-schema.mjs
npx --no-install drizzle-kit generate
```

There is deliberately no production deployment command at this checkpoint. Neither the current Sites migration directory nor the standalone Cloudflare configuration is safe to deploy from this older feature branch. After baseline reconciliation, validation and explicit deployment approval, document exact commands for that reviewed artifact and destination. Do not enable commercial flags to bypass missing prerequisites.

Rollback: this checkpoint has no production changes to roll back. Revert its feature-branch commit through a new Git commit if necessary. Do not reset shared history, delete commercial records, or apply down migrations. Once a later version has stored signed agreements or financial records, use forward corrections and restore procedures that preserve those records.

Generated dist output is validated locally but removed from Git to avoid shipping stale embedded assets. Run the build before validation or packaging.


## Baseline reconciliation completed

The feature source now incorporates Sites source commit 2484a3af548981b81d87f55362960ab7d3f9dd9c, with commercial changes merged into its newer portal. Existing connectors, data exploration, synthetic demo, import review, member invitations and notification-folder behavior are preserved. No Site or database was changed.

The unreleased commercial migrations were renamed from 0009/0010 to 0016/0017. Canonical deployed migrations 0000 through 0015 were copied byte-for-byte, with their original snapshots and journal entries. New snapshots follow that baseline. scripts/deployed-migration-hashes.json records its SQL hashes; test-commercial-upgrade verifies those hashes and a populated local upgrade. If any database has received the old experimental commercial migrations, stop and reconcile its ledger separately. Do not replay the new sequence there.

The standalone Cloudflare build is now included and validated: .cloudflare-build/worker.js is 153,270 bytes, with public assets outside the Worker. This removes the earlier embedded-assets artifact obstacle. No claim is made about deployed behavior or remote D1 integration.

All 17 offline checks pass with npm run test:offline after npm run build and npm run build:cloudflare. Drizzle reports no schema changes. The suite preserves the current portal regression checks while adding commercial ones. No live Neon test, client send, payment or paid resource was used.

Searches of saved files for the Dividend Office contract and Client Services Agreement did not locate the full 29-section text. The supplied requirements file is not that contract. Legal approval and commercial writes remain off. The remaining lifecycle, versioning, execution, ledger and department work above remains pending; this reconciliation does not claim the full operating system is complete.

### Deployment preparation after validation and explicit approval

Local preparation only:

```
npm ci --ignore-scripts
npm run build
npm run build:cloudflare
npm run test:offline
npx --no-install drizzle-kit generate
cp cloudflare/direct.example.jsonc cloudflare/direct.jsonc
```

Review that private config with the existing account, Worker, database and bucket identifiers. Verify the actual destination migration ledger and backup before any remote migration. Do not run the following commands until that review and separate production approval:

```
npm exec --yes --package wrangler@4.92.0 -- wrangler d1 migrations list dividend-office --remote --config cloudflare/direct.jsonc
npm exec --yes --package wrangler@4.92.0 -- wrangler d1 migrations apply dividend-office --remote --config cloudflare/direct.jsonc
npm exec --yes --package wrangler@4.92.0 -- wrangler deploy --config cloudflare/direct.jsonc
```

Keep both commercial flags unset. Preserve original data and secrets, verify auth, tenant isolation and notification readiness before switching the existing gateway. An approved code rollback restores the previous Worker version; it does not undo additive migrations or delete new business records.


## Full agreement and draft workflow completed

The owner supplied the actual 29-section Client Services Agreement. Its original text is preserved byte-for-byte in contracts/client-services-agreement.md. shared/agreement-template.js preserves all numbered clauses, populates the bracketed fields and representative details, and inserts the engagement's authorized subprocessor list under section 21. The supplied wording has not been represented as legally approved. Initial total remains an explicit commercial field rather than an assumed billing obligation.

The owner-only builder on Paperwork provides complete plain-text preview, persisted drafts, editing with optimistic conflict checks, version downloads and internal-review requests. The server renders structured fields and derives fee cents. New migration 0018 adds revision history and a draft compare-and-swap token; revision rows reject updates and deletion. This migration was tested locally only and has not been applied to production. Draft editing/internal review do not grant legal approval or send notifications. Client users cannot view draft bodies, revisions or the builder. Signatory email is fixed after draft creation in this UI.

A previously undetected syntax error and duplicated blocks in the feature branch's browser portal script were repaired by restoring the current portal and adding the builder cleanly. Both old and new agreement code had been missed by backend-only artifact tests. The Sites build now parses every public JavaScript file before producing an artifact. New DOM tests cover owner/client rendering, labels, full preview, escaped markup and submission, using jsdom as a free development-only dependency.

19 offline test scripts pass, plus both application builds. New checks cover original text, all 29 sections, dates, cents, server-derived text/fees, draft isolation, stale edits, preserved revisions, review state, append-only triggers and two competing draft edits. No real service calls were used. These local tests do not establish remote D1 concurrency, visual/mobile acceptance or production readiness.

New agreement sending/signing remain gated. Durable template approval, full execution/version evidence, lifecycle departments, financial corrections and the remaining operating-system phases remain pending. No production migration, deployment, client notification, invoice or payment occurred. Incremental infrastructure cost remains $0.


## Issuance race repair

Issuing an agreement now compares both the draft revision token and the exact reviewed body inside the conditional transaction update. An edit or internal-review revision committed after the issuing request reads the draft returns 409, leaving the engagement unsigned and creating no document or issuance event. This prevents signing one version while issuing another. No schema change is needed.

The portal regression injects concurrent changes immediately before the issuance transaction, covering both changed text and a changed revision with identical text. Both application builds and all 19 offline scripts passed again. The original contract remains unchanged. Remote D1 interleaving and visual/mobile acceptance remain unverified; this repair makes no production-readiness claim. No deployment, migration, client notification or financial action occurred.


## Signature concurrency and isolated preview

Client execution and lifecycle transitions now rotate the existing revision token and condition every dependent write on that unique operation token. Timestamps remain audit information. Deterministic local tests hold both requests at the same read and freeze time: competing signatures and transitions yield one success, one conflict and exactly one signature/event. This does not prove remote D1 integration.

`scripts/build-agreement-preview.mjs` creates a self-contained sample at `.preview/dividend-office-agreement-preview.html` from the actual portal UI and agreement bundle. Its APIs are in-memory mocks, with a restrictive network policy and labelled sample data. Fill sample terms, preview 29 sections, save a draft, edit it and request internal review. Reload discards its state. It is not authentication, production persistence or a signing preview. `test-agreement-preview.mjs` verifies that path through DOM interactions. No visual/mobile acceptance is claimed.

Both builds passed. The existing 19 offline checks passed after the concurrency repair; the new preview check also passed and is now included in the 20-script offline suite. No production deployment, migration, client communication or financial action occurred.


## Guided agreement builder

Paperwork now groups the full agreement into engagement details, service scope, deliverables/milestones, fees, processing and representatives. Seven service checkboxes mirror the supplied concept. Selection identifiers are validated and rendered on the server; selected service labels and explicit scope details appear in section 2. Older drafts without service selections still render and edit through the existing fields. The original 29-section contract file remains unchanged.

Live first-month estimates sum setup, project, additional and monthly fees using integer cents. Retainer run rate is monthly fees times twelve. Both are explicitly estimates; neither changes the independently agreed initial total or invoice schedule. NET30 and the original capped, simple late-charge terms remain fixed. Invalid or duplicate service identifiers are rejected. Preview text uses plain text insertion and updates as valid fields change.

Both builds and all 20 offline checks pass, including the prototype's $2,500/$5,000 example ($7,500 first month, $60,000 run rate), checkbox persistence, server-rendered selected scope, all 29 clauses and the existing draft/edit/review preview path. Tests exercise the DOM, not a rendered mobile browser. No production deployment, migration, client message or billing action occurred.


## Contract-first editor

The owner now edits highlighted passages in the full contract rather than completing a separate guided form. All structured fields appear at their corresponding contract positions. Missing or invalid entries are yellow; completed entries remain highlighted in green. Next item navigation moves focus to the first incomplete field, then to unchecked clause review prompts. Eight prompts flag commercial and processing clauses for consideration. These checkboxes are explicitly session-only and are not saved as approval evidence. Signing/date lines remain execution fields.

The editor escapes entered text, retains the complete template, preserves prior selected services when opening older drafts, and saves through existing server rendering and revision checks. New contracts use the original four editable scope passages rather than service checkboxes. Completed plain-text preview, version downloads and internal-review requests remain available. The editor now appears first in owner Paperwork, ahead of manual document issuance.

Both builds and all 20 offline checks pass. UI checks cover highlighted controls, progress, review prompts, focus navigation, safe markup, full preview, draft submission and client exclusion. The isolated preview still passes save/edit/review DOM checks. Remote D1, actual browser layout and mobile visual acceptance remain unverified. No production deployment, migration or client communication occurred.
