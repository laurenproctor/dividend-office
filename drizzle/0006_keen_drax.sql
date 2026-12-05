CREATE TABLE `acton_credentials` (
	`client_id` text PRIMARY KEY NOT NULL,
	`region` text NOT NULL,
	`account_id` text NOT NULL,
	`account_name` text NOT NULL,
	`user_email` text NOT NULL,
	`secret` text NOT NULL,
	`verified_at` text NOT NULL,
	`status` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `acton_account_tenant_unique` ON `acton_credentials` (`region`,`account_id`);--> statement-breakpoint
CREATE TABLE `acton_pending` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text NOT NULL,
	`user_id` text NOT NULL,
	`region` text NOT NULL,
	`account_id` text NOT NULL,
	`account_name` text NOT NULL,
	`user_email` text NOT NULL,
	`secret` text NOT NULL,
	`expires_at` text NOT NULL,
	`consumed_at` text NOT NULL
);
