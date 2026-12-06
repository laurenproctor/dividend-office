CREATE TABLE IF NOT EXISTS office_engagements (
 id TEXT PRIMARY KEY NOT NULL, client_id TEXT NOT NULL REFERENCES portal_clients(id), name TEXT NOT NULL,
 state TEXT NOT NULL CHECK(state IN ('draft','sent','executed','onboarding','active','suspended','closed','terminated','withdrawn')),
 draft_body TEXT NOT NULL, start_date TEXT NOT NULL, setup_cents INTEGER NOT NULL CHECK(setup_cents>=0), project_cents INTEGER NOT NULL CHECK(project_cents>=0), monthly_cents INTEGER NOT NULL CHECK(monthly_cents>=0),
 signer_email TEXT NOT NULL, document_id TEXT UNIQUE REFERENCES portal_documents(id) DEFERRABLE INITIALLY DEFERRED,
 owner_signer TEXT, owner_actor TEXT, owner_email TEXT, owner_signed_at TEXT, owner_hash TEXT,
 created_at TEXT NOT NULL, updated_at TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS office_engagements_client ON office_engagements(client_id,created_at);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS office_engagement_events (
 id TEXT PRIMARY KEY NOT NULL, engagement_id TEXT NOT NULL REFERENCES office_engagements(id), client_id TEXT NOT NULL REFERENCES portal_clients(id),
 actor_id TEXT NOT NULL, event TEXT NOT NULL, created_at TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS office_engagement_events_lookup ON office_engagement_events(engagement_id,created_at);
