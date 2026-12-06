CREATE TABLE `office_agreement_revisions` (
	`id` text PRIMARY KEY NOT NULL,
	`engagement_id` text NOT NULL,
	`client_id` text NOT NULL,
	`version` integer NOT NULL,
	`status` text NOT NULL,
	`terms_json` text NOT NULL,
	`body` text NOT NULL,
	`body_hash` text NOT NULL,
	`actor_id` text NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`engagement_id`) REFERENCES `office_engagements`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`client_id`) REFERENCES `portal_clients`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "office_agreement_revisions_status" CHECK(status IN ('draft','internal_review'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `office_agreement_revisions_engagement_version_unique` ON `office_agreement_revisions` (`engagement_id`,`version`);--> statement-breakpoint
ALTER TABLE `office_engagements` ADD `draft_token` text DEFAULT '' NOT NULL;
--> statement-breakpoint
CREATE TRIGGER office_agreement_revisions_no_update BEFORE UPDATE ON office_agreement_revisions BEGIN SELECT RAISE(ABORT, 'Agreement revisions are append-only'); END;
--> statement-breakpoint
CREATE TRIGGER office_agreement_revisions_no_delete BEFORE DELETE ON office_agreement_revisions BEGIN SELECT RAISE(ABORT, 'Agreement revisions are append-only'); END;
