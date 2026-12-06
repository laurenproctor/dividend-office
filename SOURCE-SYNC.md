# Source and deployment

The December 6, 2026 reconciliation restores the Site source missing from GitHub's December 5 snapshot, including Customer explorer, saved segments, audience review copies, import quality checks, synthetic demo data, integration adapters, and notification updates. The dashboard pass builds on that recovered source.

The application source lives in `public/`, `client/`, `worker/`, `db/`, and `drizzle/`. `dist/` is generated output and is no longer versioned. Existing copies of those build files remain in Git history. Do not edit `dist/` to change the application.

## Build and verify

1. Install dependencies with `npm ci`.
2. Run `npm run build` and `npm run validate`.
3. Run the applicable `scripts/test-*.mjs` checks. For the independent Cloudflare checks, first run `node scripts/build-cloudflare.mjs`.
4. Publish the generated Worker using the existing Site project and audience. Do not change bindings or copy runtime secrets into the repository.

The Sites source repository and GitHub repository are separate mirrors. Synchronize source commits after edits made through either route; a GitHub push alone does not publish the Site. Compare the tracked source tree, not generated bundles. Preserve newer remote changes and never force-push to reconcile divergent history.

## Dashboard pass

`public/dashboard.css` owns shared portal controls and Customer explorer layout. It loads after the existing portal styles. `public/dashboard.js` owns the session-only sidebar preference and header update count. Public marketing pages keep their existing layout.

Customer explorer retains server-side filtering, pagination, saved segment definitions, and audience snapshot creation. Common filters remain visible, advanced conditions expand when active, and an applied-filter summary shows the current scope. Saved segments and audience reviews are collapsible. The segment and review name inputs have distinct IDs and labels. Explorer responses are discarded after account or page changes.

Verification includes the Worker build, artifact validation, existing backend checks, and isolated DOM checks for label associations, sidebar expansion, filter submission, clearing, and no-result messaging. Visual checks use synthetic data; no production records are created by QA.

## TanStack Table and browser preferences

Customer explorer uses `@tanstack/table-core` 9.3.1 with vanilla JavaScript. `client/customer-table.js` is bundled into `public/customer-table.js` by the Worker build. The server owns filtering, all eight supported sort directions, and 50-row pagination. Table owns column visibility, sizing, and navigation state; it never sorts only the loaded page. Session-only column preferences contain no customer data.

The automatic Debbie acknowledgement notice is disabled for the current application configuration, which has no added advertising or visitor-analytics scripts. Theme storage defaults to the current tab session. Saving appearance between visits requires the explicit setting on `/cookies/`, where it can also be withdrawn. Authentication and provider-managed storage remain separate. Reassess consent requirements before introducing optional tracking.
