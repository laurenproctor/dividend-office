CREATE TABLE `review_requests` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`company` text NOT NULL,
	`email_platform` text DEFAULT '' NOT NULL,
	`submitted_at` text NOT NULL,
	`source_user_id` text,
	`notification_status` text DEFAULT 'pending' NOT NULL,
	`notification_message_id` text,
	`notification_error` text,
	`notification_updated_at` text,
	`is_test` text DEFAULT '0' NOT NULL
);
