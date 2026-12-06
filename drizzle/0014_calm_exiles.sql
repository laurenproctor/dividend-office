CREATE TABLE `klaviyo_credentials` (
	`client_id` text PRIMARY KEY NOT NULL,
	`account_id` text NOT NULL,
	`account_name` text NOT NULL,
	`time_zone` text NOT NULL,
	`currency` text NOT NULL,
	`test_account` text NOT NULL,
	`secret` text NOT NULL,
	`verified_at` text NOT NULL,
	`status` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `klaviyo_account_tenant_unique` ON `klaviyo_credentials` (`account_id`);--> statement-breakpoint
CREATE TABLE `klaviyo_pending` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text NOT NULL,
	`user_id` text NOT NULL,
	`account_id` text NOT NULL,
	`account_name` text NOT NULL,
	`time_zone` text NOT NULL,
	`currency` text NOT NULL,
	`test_account` text NOT NULL,
	`secret` text NOT NULL,
	`verified_at` text NOT NULL,
	`expires_at` text NOT NULL
);
