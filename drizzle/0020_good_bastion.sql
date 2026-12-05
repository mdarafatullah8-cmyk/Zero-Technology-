ALTER TABLE `personal_products` ADD `seoTitle` varchar(180);--> statement-breakpoint
ALTER TABLE `personal_products` ADD `seoDescription` varchar(320);--> statement-breakpoint
ALTER TABLE `personal_products` ADD `seoKeywords` text;--> statement-breakpoint
ALTER TABLE `store_settings` ADD `seoTitle` varchar(180) DEFAULT 'Zero Technology | Laptop Repair, Accessories & Genuine Parts';--> statement-breakpoint
ALTER TABLE `store_settings` ADD `seoDescription` varchar(320) DEFAULT 'Zero Technology provides laptop repair, genuine accessories, upgrades, batteries, chargers, storage, and certified service in Bangladesh.';--> statement-breakpoint
ALTER TABLE `store_settings` ADD `seoKeywords` text;