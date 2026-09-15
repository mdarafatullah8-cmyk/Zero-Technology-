ALTER TABLE `store_settings` ADD `masterOwnerName` varchar(180);--> statement-breakpoint
ALTER TABLE `store_settings` ADD `masterOwnerEmail` varchar(320);--> statement-breakpoint
ALTER TABLE `store_settings` ADD `masterOwnerPasswordHash` varchar(255);--> statement-breakpoint
ALTER TABLE `store_settings` ADD `masterOwnerConfiguredAt` timestamp;--> statement-breakpoint
ALTER TABLE `store_settings` ADD `masterOwnerUpdatedByOpenId` varchar(64);