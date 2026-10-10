ALTER TABLE `store_settings` ADD `secondMasterOwnerName` varchar(180);--> statement-breakpoint
ALTER TABLE `store_settings` ADD `secondMasterOwnerEmail` varchar(320);--> statement-breakpoint
ALTER TABLE `store_settings` ADD `secondMasterOwnerPasswordHash` varchar(255);--> statement-breakpoint
ALTER TABLE `store_settings` ADD `secondMasterOwnerConfiguredAt` timestamp;--> statement-breakpoint
ALTER TABLE `store_settings` ADD `secondMasterOwnerUpdatedByOpenId` varchar(64);