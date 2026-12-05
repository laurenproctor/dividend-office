# Client office setup

## Included

- `/account/`: owner client register, owner-only expiring invitations, membership isolation, immutable text agreements and typed-signature records, private PDF files, settings, avatars, notifications, CSV mapping and normalized records.
- Neon email/password authentication remains in place. Existing profiles and request records remain intact.
- The first owner email/password session can bind to the owner role only when it arrives in Lauren's authenticated native Site-owner session and the Neon email is `laurenproctor32@gmail.com`. The binding is immutable. Verified Neon ownership of that email also authorizes the owner. Unverified email claims alone never authorize administration.
- Public authentication-provider registration does not create client membership. A valid, unexpired invitation bound to the login email is required for client access. Bearer invitation links are sensitive and must be sent only to their intended recipient.
- Invitations are copy-and-send links, not automatically emailed. Tokens are hashed at rest, expire in seven days, and can be revoked. Removing membership preserves data and signatures and prevents reuse of the old invitation.
- Client members can sign for their account. The signature records the document hash, full immutable text, name, account identity, consent, timestamp and browser user agent. This is a built-in acceptance workflow, not a certified third-party signing service or legal review. Review suitability with counsel before issuing production agreements.
- CSV normalization supports customers, orders, products and order lines, up to 500 rows per import. IDs are unique within client/source/type. Reimport updates records without duplication. Cross-source identity resolution, scheduled sync, consent orchestration, email generation and ESP delivery are not implemented.

## Required before client launch

1. The Site is still owner-private. Agree on and configure an audience that allows invited clients to reach it before sending invitation links. Application membership checks remain mandatory after an audience change.
2. Finish authentication email delivery and verify password-reset and email-change delivery. These depend on the configured Neon email service. Do not enable required verification until it sends reliably.
3. Owner logs in using `laurenproctor32@gmail.com` while in the existing native owner session to bind that Neon identity. Owner password is set privately in the signup form, never by the assistant.
4. Configure `STRIPE_SECRET_KEY` as a secret Site runtime variable. The requested target is the Lauren Proctor account shown by the owner. The connector currently exposes only a different Storyworlding test account. Reconnect the correct account before billing setup. Use a test key first; select and explicitly authorize live mode before live payment testing. Enable its customer portal in Stripe Dashboard.
5. Assign each client a unique verified Stripe customer ID. Subscription activation is checked against Stripe server-side on each onboarding/data operation. Missing credentials, customer mapping or unavailable Stripe means billing stays blocked. The owner can explicitly waive billing. The owner can create the client’s Stripe customer and assign an active recurring Stripe price. Clients without an active subscription can then open Stripe Checkout from Billing. No webhook is used: subscription readiness is read directly from Stripe before each gated operation.
6. Act-On access tokens and Prelude API credentials use direct, verified adapters. Other named service buttons record setup requests only. Implement each actual OAuth/API adapter with least-privilege scopes and encrypted credentials before calling it connected. Custom requests never collect secrets or fetch arbitrary endpoints.

## Runtime storage

D1 binding `DB` contains client IDs, memberships, invitations, profiles, agreements, signatures, imports, records, notifications and audit events. R2 binding `BUCKET` stores avatars, PDF reference files and immutable source/normalized import archives. Private files require authenticated server-side client membership. There are no public object URLs.

## Validation

Run `npm run build`, `npm run validate`, `node scripts/test-portal.mjs`, `node scripts/test-accounts.mjs` and `node scripts/test-review-requests.mjs`.

## Act-On and Prelude connections

The Connections page groups CRMs (HubSpot, Salesforce, Prelude), Email platforms (Mailchimp, Klaviyo, ActiveCampaign, Act-On), eCommerce platforms (Shopify, WooCommerce, Magento), and custom requests. Act-On and Prelude perform live account verification. Other named services save setup requests. Custom requests retain the service name and optional data requirements, never credentials.

Act-On uses a manual API access token for an existing account, with US and EU gateway choices. The Worker calls the provider's documented `GET /api/1/account`, displays its returned identity, then requires explicit account confirmation. It does not create Act-On subscriptions or users, sync contacts, send emails, or refresh OAuth tokens. Tokens may expire and need replacement. Act-On supports OAuth, but the button flow still requires a registered Act-On application, client ID, client secret and approved callback URL.

Prelude uses the documented customer cluster URL, database name, username and password. The Worker accepts only HTTPS cluster addresses on `prelude.software`, posts XML to the fixed `api.pl` endpoint, and verifies access with a `GET_CUSTOMERS` query constrained to an impossible customer ID. The password is encrypted before storage and never returned to the browser. Prelude does not publish an OAuth flow or API-key scheme, so the UI identifies secure API credentials as the available method and does not pretend that a button can authorize access.

Runtime secret `CONNECTION_ENCRYPTION_KEY` is a 32-byte base64url AES-GCM key. Keep it as a secret runtime variable. Never replace it without re-encrypting existing credentials or arranging reconnects. Tokens and passwords are encrypted with a random IV and client-bound authenticated data, stored separately from public connection metadata, and never returned by API responses. Verification challenges expire after ten minutes, bind to both client and user, and cannot be replayed. One regional Act-On account or Prelude database can belong to only one client. Disconnect removes its credential and pending verifications while preserving imported records.

Run `node scripts/test-acton.mjs` after building. Provider responses in this test are mocked. A live account requires entering a valid token directly in the portal and checking its returned account identity.

## Account navigation and invitations

The owner starts at All accounts, creates a client company account, then manages its People & invites page. Invitations always use `/api/portal/clients/:clientId/invites` and return both the account ID and company name. The UI binds each invite form and access action to the account displayed when that form was rendered. Switching accounts clears the old invitation result and ignores stale loading responses. Account-specific member and invitation lists are never mixed into the global account register.

Invitation delivery remains copy-and-send. The UI explicitly says that creating a link has not sent an email. Account creation and this redesign do not add an outbound invitation email provider.
