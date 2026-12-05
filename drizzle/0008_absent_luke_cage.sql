CREATE TABLE `prelude_credentials` (
	`client_id` text PRIMARY KEY NOT NULL,
	`cluster_url` text NOT NULL,
	`database_name` text NOT NULL,
	`username` text NOT NULL,
	`secret` text NOT NULL,
	`verified_at` text NOT NULL,
	`status` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `prelude_database_tenant_unique` ON `prelude_credentials` (`cluster_url`,`database_name`);--> statement-breakpoint
CREATE TABLE `prelude_pending` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text NOT NULL,
	`user_id` text NOT NULL,
	`cluster_url` text NOT NULL,
	`database_name` text NOT NULL,
	`username` text NOT NULL,
	`secret` text NOT NULL,
	`expires_at` text NOT NULL,
	`consumed_at` text NOT NULL
);
