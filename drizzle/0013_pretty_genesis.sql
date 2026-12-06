CREATE TABLE `salesforce_credentials` (
	`client_id` text PRIMARY KEY NOT NULL,
	`org_id` text NOT NULL,
	`org_name` text NOT NULL,
	`org_type` text NOT NULL,
	`is_sandbox` text NOT NULL,
	`login_url` text NOT NULL,
	`instance_url` text NOT NULL,
	`secret` text NOT NULL,
	`verified_at` text NOT NULL,
	`status` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `salesforce_org_tenant_unique` ON `salesforce_credentials` (`org_id`);--> statement-breakpoint
CREATE TABLE `salesforce_pending` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text NOT NULL,
	`user_id` text NOT NULL,
	`org_id` text NOT NULL,
	`org_name` text NOT NULL,
	`org_type` text NOT NULL,
	`is_sandbox` text NOT NULL,
	`login_url` text NOT NULL,
	`instance_url` text NOT NULL,
	`secret` text NOT NULL,
	`expires_at` text NOT NULL,
	`consumed_at` text NOT NULL
);
