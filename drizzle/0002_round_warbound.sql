CREATE TABLE `portal_audit` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text DEFAULT '' NOT NULL,
	`user_id` text DEFAULT '' NOT NULL,
	`action` text DEFAULT '' NOT NULL,
	`detail` text DEFAULT '' NOT NULL,
	`created_at` text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE TABLE `portal_clients` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text DEFAULT '' NOT NULL,
	`created_at` text DEFAULT '' NOT NULL,
	`billing_customer_id` text DEFAULT '' NOT NULL,
	`billing_waived` text DEFAULT '0' NOT NULL,
	`paperwork_waived` text DEFAULT '0' NOT NULL
);
--> statement-breakpoint
CREATE TABLE `portal_connections` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text DEFAULT '' NOT NULL,
	`provider` text DEFAULT '' NOT NULL,
	`status` text DEFAULT '' NOT NULL,
	`created_at` text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE TABLE `portal_documents` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text DEFAULT '' NOT NULL,
	`title` text DEFAULT '' NOT NULL,
	`kind` text DEFAULT '' NOT NULL,
	`body` text DEFAULT '' NOT NULL,
	`body_hash` text DEFAULT '' NOT NULL,
	`required` text DEFAULT '1' NOT NULL,
	`created_at` text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE TABLE `portal_imports` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text DEFAULT '' NOT NULL,
	`source` text DEFAULT '' NOT NULL,
	`record_type` text DEFAULT '' NOT NULL,
	`mapping` text DEFAULT '' NOT NULL,
	`row_count` text DEFAULT '' NOT NULL,
	`created_by` text DEFAULT '' NOT NULL,
	`created_at` text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE TABLE `portal_invites` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text DEFAULT '' NOT NULL,
	`email` text DEFAULT '' NOT NULL,
	`token_hash` text DEFAULT '' NOT NULL,
	`expires_at` text DEFAULT '' NOT NULL,
	`accepted_by` text DEFAULT '' NOT NULL,
	`revoked_at` text DEFAULT '' NOT NULL,
	`created_at` text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE TABLE `portal_members` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text DEFAULT '' NOT NULL,
	`user_id` text DEFAULT '' NOT NULL,
	`email` text DEFAULT '' NOT NULL,
	`created_at` text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE TABLE `portal_notifications` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text DEFAULT '' NOT NULL,
	`client_id` text DEFAULT '' NOT NULL,
	`message` text DEFAULT '' NOT NULL,
	`read_at` text DEFAULT '' NOT NULL,
	`created_at` text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE TABLE `portal_profiles` (
	`user_id` text PRIMARY KEY NOT NULL,
	`first_name` text DEFAULT '' NOT NULL,
	`last_name` text DEFAULT '' NOT NULL,
	`avatar_key` text DEFAULT '' NOT NULL,
	`updated_at` text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE TABLE `portal_records` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text DEFAULT '' NOT NULL,
	`source` text DEFAULT '' NOT NULL,
	`record_type` text DEFAULT '' NOT NULL,
	`external_id` text DEFAULT '' NOT NULL,
	`payload` text DEFAULT '' NOT NULL,
	`import_id` text DEFAULT '' NOT NULL,
	`updated_at` text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE TABLE `portal_signatures` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text DEFAULT '' NOT NULL,
	`document_id` text DEFAULT '' NOT NULL,
	`user_id` text DEFAULT '' NOT NULL,
	`email` text DEFAULT '' NOT NULL,
	`signer_name` text DEFAULT '' NOT NULL,
	`body_hash` text DEFAULT '' NOT NULL,
	`consent` text DEFAULT '' NOT NULL,
	`signed_at` text DEFAULT '' NOT NULL,
	`user_agent` text DEFAULT '' NOT NULL
);
