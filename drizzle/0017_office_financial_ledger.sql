CREATE TABLE IF NOT EXISTS office_invoices (
 id TEXT PRIMARY KEY NOT NULL,
 client_id TEXT NOT NULL REFERENCES portal_clients(id),
 engagement_id TEXT NOT NULL REFERENCES office_engagements(id),
 agreement_hash TEXT NOT NULL,
 fee_kind TEXT NOT NULL CHECK(fee_kind IN ('setup','project','monthly')),
 period TEXT NOT NULL,
 amount_cents INTEGER NOT NULL CHECK(amount_cents>0),
 issued_on TEXT NOT NULL,
 due_on TEXT NOT NULL,
 created_by TEXT NOT NULL,
 created_at TEXT NOT NULL,
 UNIQUE(engagement_id,fee_kind,period)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS office_invoices_client ON office_invoices(client_id,due_on);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS office_payments (
 id TEXT PRIMARY KEY NOT NULL,
 invoice_id TEXT NOT NULL REFERENCES office_invoices(id),
 client_id TEXT NOT NULL REFERENCES portal_clients(id),
 amount_cents INTEGER NOT NULL CHECK(amount_cents>0),
 received_on TEXT NOT NULL,
 reference TEXT NOT NULL,
 created_by TEXT NOT NULL,
 created_at TEXT NOT NULL,
 UNIQUE(client_id,reference)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS office_payments_invoice ON office_payments(invoice_id);
