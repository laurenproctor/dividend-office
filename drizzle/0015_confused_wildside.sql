CREATE TABLE `portal_audience_snapshots` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text DEFAULT '' NOT NULL,
	`segment_id` text DEFAULT '' NOT NULL,
	`name` text DEFAULT '' NOT NULL,
	`definition` text DEFAULT '{}' NOT NULL,
	`audience` text DEFAULT '[]' NOT NULL,
	`row_count` text DEFAULT '0' NOT NULL,
	`created_by` text DEFAULT '' NOT NULL,
	`created_at` text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE INDEX `portal_audience_snapshots_client_created_idx` ON `portal_audience_snapshots` (`client_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `portal_segments` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text DEFAULT '' NOT NULL,
	`name` text DEFAULT '' NOT NULL,
	`definition` text DEFAULT '{}' NOT NULL,
	`created_by` text DEFAULT '' NOT NULL,
	`created_at` text DEFAULT '' NOT NULL,
	`updated_at` text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE INDEX `portal_segments_client_updated_idx` ON `portal_segments` (`client_id`,`updated_at`);--> statement-breakpoint
CREATE INDEX `portal_records_client_type_source_idx` ON `portal_records` (`client_id`,`record_type`,`source`);--> statement-breakpoint
CREATE INDEX `portal_records_client_updated_idx` ON `portal_records` (`client_id`,`updated_at`);