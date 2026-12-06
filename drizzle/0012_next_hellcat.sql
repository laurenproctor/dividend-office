CREATE TABLE `google_analytics_credentials` (
	`client_id` text PRIMARY KEY NOT NULL,
	`property_id` text NOT NULL,
	`property_name` text NOT NULL,
	`time_zone` text NOT NULL,
	`currency_code` text NOT NULL,
	`service_account_email` text NOT NULL,
	`secret` text NOT NULL,
	`verified_at` text NOT NULL,
	`status` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `google_analytics_property_tenant_unique` ON `google_analytics_credentials` (`property_id`);--> statement-breakpoint
CREATE TABLE `google_analytics_pending` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text NOT NULL,
	`user_id` text NOT NULL,
	`property_id` text NOT NULL,
	`property_name` text NOT NULL,
	`time_zone` text NOT NULL,
	`currency_code` text NOT NULL,
	`service_account_email` text NOT NULL,
	`secret` text NOT NULL,
	`expires_at` text NOT NULL,
	`consumed_at` text NOT NULL
);
