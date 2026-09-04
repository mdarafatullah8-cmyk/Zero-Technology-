ALTER TABLE `personal_products` ADD `barcode` varchar(120);--> statement-breakpoint
ALTER TABLE `personal_products` ADD CONSTRAINT `personal_products_sku_unique` UNIQUE(`sku`);--> statement-breakpoint
ALTER TABLE `personal_products` ADD CONSTRAINT `personal_products_barcode_unique` UNIQUE(`barcode`);