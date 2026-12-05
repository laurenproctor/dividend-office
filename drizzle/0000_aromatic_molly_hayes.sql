CREATE TABLE `accounts` (
	`user_id` text PRIMARY KEY NOT NULL,
	`work_email` text NOT NULL,
	`company` text DEFAULT '' NOT NULL,
	`goal` text DEFAULT '' NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
