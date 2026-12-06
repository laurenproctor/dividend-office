CREATE TABLE `hubspot_credentials` (
	`client_id` text PRIMARY KEY NOT NULL,
	`account_id` text NOT NULL,
	`account_name` text NOT NULL,
	`time_zone` text NOT NULL,
	`currency` text NOT NULL,
	`data_hosting_location` text NOT NULL,
	`auth_type` text NOT NULL,
	`api_version` text NOT NULL,
	`secret` text NOT NULL,
	`verified_at` text NOT NULL,
	`status` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `hubspot_account_tenant_unique` ON `hubspot_credentials` (`account_id`);--> statement-breakpoint
CREATE TABLE `hubspot_pending` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text NOT NULL,
	`user_id` text NOT NULL,
	`account_id` text NOT NULL,
	`account_name` text NOT NULL,
	`time_zone` text NOT NULL,
	`currency` text NOT NULL,
	`data_hosting_location` text NOT NULL,
	`auth_type` text NOT NULL,
	`api_version` text NOT NULL,
	`secret` text NOT NULL,
	`expires_at` text NOT NULL,
	`consumed_at` text NOT NULL
);
