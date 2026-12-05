# Cloudflare deployment

This first deployment is a lightweight Cloudflare Worker gateway to the existing Sites application. It is not a standalone database migration. The original Site, Neon authentication, D1 records, R2 files, Stripe configuration and request notification tools remain the single backend. Do not turn off the original Site.

The Worker forwards app session cookies only for API requests, removes caller-supplied identity headers, checks write origins before forwarding, streams video range responses, and disables private response caching. Native ChatGPT sign-in and the original owner-only review inbox stay on the original Site address. Register the deployed Cloudflare origin as a trusted Neon Auth domain before testing email/password login there.

Deploy only on the existing Free plan. No subscription upgrade or new R2 storage is required for this gateway. Cloudflare Free request and CPU limits apply across the account. Website requests still depend on the original Site being available.
