ALTER TABLE `store_settings` ADD `brandLogoUrl` text;--> statement-breakpoint
ALTER TABLE `store_settings` ADD `brandLogoKey` varchar(500);--> statement-breakpoint
ALTER TABLE `store_settings` ADD `brandLogoAlt` varchar(255);--> statement-breakpoint
ALTER TABLE `store_settings` ADD `brandLogoVisible` int DEFAULT 1 NOT NULL;