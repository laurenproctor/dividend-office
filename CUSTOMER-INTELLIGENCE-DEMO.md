# Customer intelligence demonstration

Open `/account/?tab=intelligence` after signing in, or choose Intelligence demo in the existing sidebar. The existing Customer explorer continues to use authorized account records.

## Demonstrated behavior

Three exact sample questions produce editable plans. The fixed clock is October 2, 2026, so last complete quarter means July 1 through September 30, with an exclusive October 1 boundary. September is the only alternate supported window. Every source record is in September, so both supported windows intentionally have the same totals. Unsupported text, metrics, currencies and windows are rejected.

Fictional Northline Supply contains 9 organizations, 12 branches and 16 contacts, including 11 email-eligible contacts. All-customer totals are $167,000 current and $195,000 prior. Default declining contractors yield 3 organizations, 7 contacts and 4 eligible contacts. Stonebridge is $15,000 versus $20,000, a 25% decline. Summit is $46,500 toward $50,000.

TanStack handles local sorting, selection and visibility over the complete fixture. Saved views contain only sample plans and table preferences in session storage. Review state stays in memory and resets when the plan or scenario changes. Selected results require passing source checks and an explicit human review before local sample downloads. Audience CSVs exclude suppressed, unsubscribed and unknown-permission contacts. No sending exists.

## Verification boundary

Materialized branch values, exact-decimal source records and mock ERP controls are separately authored fixtures. Checks parse the source values with BigInt integer arithmetic and compare both periods and percentage changes. This demonstrates a separate calculation path, not independent external assurance. Scenario NL-ADJ-250 adds $250 to the Stonebridge East source file without changing the snapshot or mock ERP controls, making current source total $15,250. Review and preparation remain blocked for that result.

The Query tab contains illustrative parameterized SQL. It is not executed by the browser. The test suite executes it in isolated SQLite fixture tables, including another tenant, to check filter equivalence and tenant exclusion.

## Production prerequisites

A server-side query compiler with allowlisted metrics and validated plans; authorized tenant membership enforced on every source query; versioned source snapshots and reconciliation against an independently obtained ledger/control feed; durable human-review records tied to query, snapshot and metric versions; permission-aware saved views and exports; audit logs and monitoring. Any model would only propose a plan for validation and human inspection. Outbound preparation, approval and sending would require a separately scoped backend workflow. This implementation adds none of those services and changes no database schema.

## Validation

`npm run test:intelligence` checks totals, source reconciliation, discrepancy blocking inputs, filters, organization/contact counts, TanStack controls and illustrative SQL tenant isolation. Browser and DOM workflow checks cover desktop/mobile layout, keyboard tabs, question previews, column controls, saved views, review gating, suppressed-contact exports and downloads with zero demo network calls. Existing account, portal and integration tests also pass.

## Copy review

Reviewed the supplied dividend-office-lamp(1).zip after Explorer validation. Incorporated data-readiness requirements, revenue measurement distinctions and proposed operating safeguards into Process. Clarified the invitation path on signup and the downloadable brief/contact distinction on Contact. Kept proposed pricing, setup-time estimates, fictional staff and additional page concepts out of the live commercial offer.
