CREATE TABLE `shopify_credentials` (
	`client_id` text PRIMARY KEY NOT NULL,
	`shop_id` text NOT NULL,
	`shop_domain` text NOT NULL,
	`shop_name` text NOT NULL,
	`primary_domain` text NOT NULL,
	`scopes` text NOT NULL,
	`secret` text NOT NULL,
	`verified_at` text NOT NULL,
	`status` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `shopify_store_tenant_unique` ON `shopify_credentials` (`shop_id`);--> statement-breakpoint
CREATE TABLE `shopify_pending` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text NOT NULL,
	`user_id` text NOT NULL,
	`shop_id` text NOT NULL,
	`shop_domain` text NOT NULL,
	`shop_name` text NOT NULL,
	`primary_domain` text NOT NULL,
	`scopes` text NOT NULL,
	`secret` text NOT NULL,
	`expires_at` text NOT NULL,
	`consumed_at` text NOT NULL
);
