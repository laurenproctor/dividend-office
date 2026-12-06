CREATE TABLE `woocommerce_credentials` (
	`client_id` text PRIMARY KEY NOT NULL,
	`store_url` text NOT NULL,
	`store_name` text NOT NULL,
	`wc_version` text NOT NULL,
	`wp_version` text NOT NULL,
	`secret` text NOT NULL,
	`verified_at` text NOT NULL,
	`status` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `woocommerce_store_tenant_unique` ON `woocommerce_credentials` (`store_url`);--> statement-breakpoint
CREATE TABLE `woocommerce_pending` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text NOT NULL,
	`user_id` text NOT NULL,
	`store_url` text NOT NULL,
	`store_name` text NOT NULL,
	`wc_version` text NOT NULL,
	`wp_version` text NOT NULL,
	`secret` text NOT NULL,
	`expires_at` text NOT NULL,
	`consumed_at` text NOT NULL
);
